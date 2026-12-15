// Fills the Supabase database with dummy data so the feed algorithm has something to work with.
//   npm run seed                    insert dummy data
//   npm run seed -- --dry-run       only print what would be inserted (no network, no key needed)
//   npm run seed -- --reset         remove everything this script has inserted
//
// Needs two variables in .env.local (git-ignored):
//   EXPO_PUBLIC_SUPABASE_URL   (already there)
//   SUPABASE_SECRET_KEY        the secret key from Supabase > Project Settings > API Keys.
//                              Never prefix it with EXPO_PUBLIC_ (that would ship it in the app).
//
// Seeded rows are recognisable: ids start with 5eed0000- and the auth users are seed-N@example.com.
// The data is generated from a fixed random seed, so the structure is the same on every run
// (only the timestamps move with the current time).
import { createClient } from '@supabase/supabase-js';

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const RESET = args.has('--reset');

const POST_COUNT = 200;
const PROFILE_COUNT = 30;
const DAYS_OF_HISTORY = 30;
const EMAIL_DOMAIN = '@example.com';

// ---------------------------------------------------------------------------------------------
// Random helpers (seeded, so everyone gets the same data)
// ---------------------------------------------------------------------------------------------

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261215);
const chance = (p) => rand() < p;
const pick = (list) => list[Math.floor(rand() * list.length)];
const int = (min, max) => min + Math.floor(rand() * (max - min + 1));
const between = (fromMs, toMs) => new Date(fromMs + rand() * (toMs - fromMs)).toISOString();

function sample(list, count) {
  const copy = [...list];
  const result = [];
  while (result.length < count && copy.length > 0) {
    result.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  }
  return result;
}

// ---------------------------------------------------------------------------------------------
// Ids. Seeded rows get a recognisable prefix so --reset can find them again.
// ---------------------------------------------------------------------------------------------

const KIND = { organization: '0001', post: '0002', image: '0003', share: '0004', interest: '0005' };
const seedId = (kind, n) => `5eed0000-${KIND[kind]}-4000-8000-${String(n).padStart(12, '0')}`;
const ID_MIN = '5eed0000-0000-0000-0000-000000000000';
const ID_MAX = '5eed0000-ffff-ffff-ffff-ffffffffffff';

// ---------------------------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------------------------

const INTERESTS = [
  'Sport',
  'Musik',
  'Spex & teater',
  'Teknik',
  'Spel',
  'Mat & dryck',
  'Fest',
  'Natur & friluft',
  'Konst',
  'Karriär',
  'Hållbarhet',
  'Språk',
];

// texts: plain posts. events: [title, text, location].
const CONTENT = {
  Sport: {
    texts: [
      'Vilka är på för en löprunda längs älven imorgon bitti? Alla tempon är välkomna!',
      'Träningen igår var grym, tack alla som kom! Nästa vecka kör vi intervaller.',
      'Vi söker fler spelare till vårens lag. Ingen erfarenhet krävs, bara lust att röra på sig.',
    ],
    events: [
      [
        'Nybörjarturnering',
        'Alla nivåer är välkomna. Vi fixar bollar och västar, du tar med energin.',
        'Idrottshuset',
      ],
      ['Gemensam morgonlöpning', 'Lugnt tempo längs älven och fika efteråt.', 'Älvpromenaden'],
      ['Öppen träning', 'Kom och prova, första gången är gratis.', 'Campus Arena'],
    ],
  },
  Musik: {
    texts: [
      'Repetitionen igår lät bättre än någonsin. Konserten kommer bli något extra!',
      'Har du en röst eller ett instrument som ligger och dammar? Vi vill höra av dig.',
      'Nya låtar i repertoaren! Kom och lyssna på nästa övning.',
    ],
    events: [
      ['Vårkonsert', 'Kvällens program bjuder på allt från klassiskt till pop.', 'Aula Nordica'],
      ['Öppen scen', 'Spela, sjung eller lyssna. Anmäl dig på plats.', 'Studenthuset'],
      [
        'Sjung med-kväll',
        'Vi sjunger kända låtar tillsammans. Texthäften finns.',
        'Universumhuset',
      ],
    ],
  },
  'Spex & teater': {
    texts: [
      'Manuset är äntligen klart och rollistan släpps snart. Håll ögonen öppna!',
      'Vi behöver folk bakom scenen också: ljud, ljus, kostym och rekvisita.',
      'Tack för en fantastisk repetition, ni är grymma!',
    ],
    events: [
      [
        'Auditions till vårspexet',
        'Ta med en sångtext eller en monolog. Ingen förkunskap krävs.',
        'Aula Nordica',
      ],
      ['Kostymbygge', 'Vi syr, limmar och fixar. Fika ingår.', 'Studenthuset'],
      ['Generalrepetition', 'Publik är välkommen, men håll det hemligt.', 'Umeå Folkets Hus'],
    ],
  },
  Teknik: {
    texts: [
      'Vi har startat ett nytt projekt och söker fler som vill vara med och bygga.',
      'Workshopen igår var full av bra frågor. Slides kommer snart här.',
      'Någon som är bra på Python eller elektronik? Vi behöver dig!',
    ],
    events: [
      [
        'Informationskväll med pizza',
        'Vi berättar om vad vi gör och hur du kan vara med. Pizza finns.',
        'Aula Nordica',
      ],
      ['Hackkväll', 'Ta med dator och en idé, så bygger vi tillsammans.', 'Universumhuset'],
      [
        'Gästföreläsning om framtidens energi',
        'En gäst från industrin berättar om sin vardag.',
        'Naturvetarhuset',
      ],
    ],
  },
  Spel: {
    texts: [
      'Spelkväll på torsdag! Vi har både brädspel och konsoler på plats.',
      'Någon som vill vara med i vår nya Dungeons & Dragons-kampanj?',
      'Turneringen närmar sig och vi behöver fler lag. Anmäl er nu!',
    ],
    events: [
      ['Brädspelskväll', 'Ta med dina favoriter eller låna av oss.', 'Studenthuset'],
      ['LAN-helg', 'Två dagar med spel, snacks och dålig sömn.', 'Universumhuset'],
      ['Mario Kart-turnering', 'Vinnaren får evig ära och en pokal.', 'Studenthuset'],
    ],
  },
  'Mat & dryck': {
    texts: [
      'Veckans recept: krämig svamppasta som kostar under 30 kronor per portion.',
      'Vi lagade tacos igår och det blev ett fantastiskt kaos i köket.',
      'Har du ett familjerecept du vill dela? Skicka in det så provlagar vi!',
    ],
    events: [
      [
        'Gemensam matlagning',
        'Vi lagar tre rätter tillsammans och äter allt efteråt.',
        'Studenthuset',
      ],
      [
        'Fikakväll med bakningstävling',
        'Baka något gott och ta med. Juryn är hungrig.',
        'Samhällsvetarhuset',
      ],
      [
        'Vinprovning',
        'Smaka på olika viner och lär dig om dem. Åldersgräns 20 år.',
        'Umeå Folkets Hus',
      ],
    ],
  },
  Fest: {
    texts: [
      'Biljetterna till fredagens fest är släppta, och de brukar ta slut snabbt!',
      'Tack för en galen kväll! Ni gjorde det till en kväll att minnas.',
      'Vi söker funktionärer till nästa pub. Du får gratis inträde och mat.',
    ],
    events: [
      ['Fredagspub', 'Musik, mat och gott sällskap. Ta med studentleg.', 'Studenthuset'],
      ['Temafest: 90-tal', 'Klä ut dig i din bästa 90-talsstil.', 'Umeå Folkets Hus'],
      ['Efterfest på campus', 'Dörrarna öppnas klockan 22.', 'Universumhuset'],
    ],
  },
  'Natur & friluft': {
    texts: [
      'Snön har äntligen kommit! Vi planerar en skidtur i helgen, hänger du med?',
      'Fantastisk dagstur igår, och utsikten var värd varje steg.',
      'Behöver du låna utrustning? Vi har både pjäxor och ryggsäckar att låna ut.',
    ],
    events: [
      [
        'Skidtur på Nydalasjön',
        'Ta med skidor eller hyr av oss. Termos och macka rekommenderas.',
        'Nydalasjön',
      ],
      [
        'Skogspromenad och grillning',
        'Vi går en lugn runda och grillar vid eldplatsen.',
        'Gammlia',
      ],
      [
        'Norrskenskväll',
        'Vi åker ut från stan för att jaga norrsken. Ta med varma kläder.',
        'Samling vid Universumhuset',
      ],
    ],
  },
  Konst: {
    texts: [
      'Nytt fotoprojekt på temat vinterljus. Skicka in dina bilder senast söndag!',
      'Vernissagen närmar sig. Vi hänger upp verken i veckan.',
      'Kom och måla med oss, material finns på plats.',
    ],
    events: [
      [
        'Vernissage',
        'Vi visar upp studenternas verk. Det bjuds på dryck och tilltugg.',
        'Studenthuset',
      ],
      ['Målarkväll', 'Inga förkunskaper behövs, bara nyfikenhet.', 'Designhögskolan'],
      [
        'Fotowalk i centrum',
        'Vi går runt i stan och fotograferar. Ta med kamera eller telefon.',
        'Rådhustorget',
      ],
    ],
  },
  Karriär: {
    texts: [
      'Nu öppnar anmälan till karriärmässan! Över 40 företag kommer att vara på plats.',
      'Tips: ta med ett uppdaterat CV och våga fråga. Företagen vill träffa dig.',
      'Vi söker studenter som vill hjälpa till under mässan.',
    ],
    events: [
      ['Karriärmässa', 'Träffa företag, ställ frågor och knyt kontakter.', 'Umeå Folkets Hus'],
      ['CV-workshop', 'Vi går igenom hur du skriver ett CV som sticker ut.', 'Samhällsvetarhuset'],
      ['Mingel med alumner', 'Hör hur det gick för dem som tog examen före dig.', 'Studenthuset'],
    ],
  },
  Hållbarhet: {
    texts: [
      'Klädbytardagen blev en succé! Över 200 plagg fick nya ägare.',
      'Små steg gör skillnad: ta med egen kaffekopp så sparar vi hundratals muggar.',
      'Vi startar en odlingsgrupp på campus. Vill du vara med?',
    ],
    events: [
      ['Klädbytardag', 'Ta med kläder du inte använder och byt mot något nytt.', 'Studenthuset'],
      ['Plockardag', 'Vi plockar skräp i närområdet och bjuder på fika efteråt.', 'Campus'],
      [
        'Föredrag om cirkulär ekonomi',
        'En forskare berättar hur vi kan minska vårt avfall.',
        'Aula Nordica',
      ],
    ],
  },
  Språk: {
    texts: [
      'Språkcaféet har öppet varje onsdag. Kom och prata, oavsett nivå!',
      'Idag lärde vi oss svordomar på sju språk. Ni missade kvällen.',
      'Vi söker fler som kan hjälpa till att lära ut svenska, engelska eller spanska.',
    ],
    events: [
      [
        'Språkcafé',
        'Prata, fika och träffa nya vänner från hela världen.',
        'Universitetsbiblioteket',
      ],
      ['Internationell middag', 'Alla tar med en rätt från sitt hemland.', 'Studenthuset'],
      ['Tandem-träff', 'Hitta någon att byta språk med.', 'Studenthuset'],
    ],
  },
};

const GENERIC_TEXTS = [
  'Hej allihopa! Glöm inte att följa oss för att få veta mer om vad som händer.',
  'Tack till alla som kom igår, ni gjorde kvällen!',
  'Vi söker nya medlemmar till terminen. Kom förbi och säg hej!',
  'Påminnelse: anmälan stänger på fredag.',
];

const ORGANIZATIONS = [
  [
    'Umeå Fotbollsförening',
    'Sport',
    '#2E7D32',
    'Fotboll för alla nivåer, från nybörjare till seriespel.',
    ['Sport'],
  ],
  [
    'Kårspexet',
    'Kultur',
    '#8E24AA',
    'Studentspex med sång, dans och mycket skratt.',
    ['Spex & teater', 'Musik'],
  ],
  [
    'Ingenjörer utan gränser Umeå',
    'Ideell',
    '#F9A825',
    'Ingenjörer som bygger lösningar för en bättre värld.',
    ['Teknik', 'Hållbarhet'],
  ],
  [
    'Umeå Studentkör',
    'Kultur',
    '#C62828',
    'En kör för alla som gillar att sjunga tillsammans.',
    ['Musik'],
  ],
  [
    'Spelföreningen Respawn',
    'Fritid',
    '#3949AB',
    'Brädspel, rollspel och datorspel för alla spelnördar.',
    ['Spel'],
  ],
  [
    'Matlagningsklubben Gaffeln',
    'Fritid',
    '#EF6C00',
    'Vi lagar mat tillsammans och delar recept.',
    ['Mat & dryck'],
  ],
  [
    'Friluftsfrämjandet Studenterna',
    'Sport',
    '#00897B',
    'Skidor, vandring och äventyr i norr.',
    ['Natur & friluft', 'Sport'],
  ],
  [
    'Fotoklubben Bländaren',
    'Kultur',
    '#546E7A',
    'För dig som gillar att fånga ögonblick.',
    ['Konst'],
  ],
  [
    'Karriärforum Umeå',
    'Karriär',
    '#1565C0',
    'Vi kopplar ihop studenter med arbetslivet.',
    ['Karriär'],
  ],
  [
    'Klättringsklubben Greppet',
    'Sport',
    '#6D4C41',
    'Klättring inomhus och utomhus, för alla nivåer.',
    ['Sport', 'Natur & friluft'],
  ],
  [
    'Hållbara Studenter',
    'Ideell',
    '#43A047',
    'Vi jobbar för en hållbar studentstad.',
    ['Hållbarhet'],
  ],
  [
    'Språkcaféet Babel',
    'Fritid',
    '#00ACC1',
    'Träffa nya vänner och öva språk tillsammans.',
    ['Språk'],
  ],
  [
    'Nattklubbskommittén',
    'Fest',
    '#D81B60',
    'Vi ordnar studentstadens bästa fester.',
    ['Fest', 'Musik'],
  ],
  [
    'Datasektionen',
    'Studier',
    '#5E35B1',
    'Programmering, hackathons och spelutveckling.',
    ['Teknik', 'Spel'],
  ],
  [
    'Konstföreningen Palett',
    'Kultur',
    '#FB8C00',
    'Måla, rita och ställ ut tillsammans.',
    ['Konst'],
  ],
];

const FIRST_NAMES = [
  'Emma',
  'Oskar',
  'Alva',
  'Elias',
  'Maja',
  'Liam',
  'Ella',
  'Noah',
  'Freja',
  'Hugo',
  'Ines',
  'Isak',
  'Saga',
  'Viktor',
  'Wilma',
];
const LAST_NAMES = [
  'Andersson',
  'Johansson',
  'Lindgren',
  'Nilsson',
  'Eriksson',
  'Larsson',
  'Olsson',
  'Persson',
  'Svensson',
  'Gustafsson',
  'Pettersson',
  'Jonsson',
  'Karlsson',
  'Lundqvist',
  'Bergström',
];
const PROGRAMMES = [
  'Civilingenjör i teknisk fysik',
  'Civilingenjör i datateknik',
  'Sjuksköterskeprogrammet',
  'Läkarprogrammet',
  'Juristprogrammet',
  'Samhällsvetarprogrammet',
  'Psykologprogrammet',
  'Arkitektprogrammet',
  'Civilekonomprogrammet',
  'Biologiprogrammet',
  'Lärarprogrammet',
  'Designprogrammet',
];
const BIOS = [
  'Nyfiken på det mesta.',
  'Kaffe först, sedan allt annat.',
  'Alltid på väg till nästa event.',
  'Läser, tränar och försöker sova.',
  'Flyttade hit för studierna och stannade för människorna.',
];

// ---------------------------------------------------------------------------------------------
// Build all rows in memory
// ---------------------------------------------------------------------------------------------

// profileIds: the auth user ids (one per profile). interestIds: name -> id.
function buildData(profileIds, interestIds, now) {
  const nowMs = now.getTime();
  const DAY = 24 * 60 * 60 * 1000;
  const HOUR = 60 * 60 * 1000;

  const profileDefs = Array.from({ length: PROFILE_COUNT }, (_, i) => ({
    name: `${FIRST_NAMES[i % 15]} ${LAST_NAMES[(i * 4 + (i >= 15 ? 1 : 0)) % 15]}`,
    programme: chance(0.8) ? pick(PROGRAMMES) : null,
    bio: chance(0.5) ? pick(BIOS) : null,
    interests: sample(INTERESTS, int(2, 5)),
  }));

  const orgs = ORGANIZATIONS.map(([name, category, color, description, interests], i) => ({
    id: seedId('organization', i + 1),
    name,
    category,
    color,
    description,
    interests,
    members: sample([...profileDefs.keys()], int(2, 6)), // first one is the admin
  }));

  const orgFollows = profileDefs.map((profile) => {
    const followed = new Set();
    orgs.forEach((org, orgIndex) => {
      const shared = org.interests.some((name) => profile.interests.includes(name));
      if (chance(shared ? 0.5 : 0.08)) followed.add(orgIndex);
    });
    return followed;
  });

  // Posts
  const posts = [];
  for (let i = 0; i < POST_COUNT; i++) {
    const orgIndex = int(0, orgs.length - 1);
    const org = orgs[orgIndex];
    const authorIndex = pick(org.members);
    const createdMs = nowMs - rand() * DAYS_OF_HISTORY * DAY;
    const roll = rand();
    const kind = roll < 0.3 ? 'event' : roll < 0.5 ? 'picture' : 'text';
    const mainInterest = pick(org.interests);

    const post = {
      id: seedId('post', i + 1),
      orgIndex,
      authorIndex,
      createdMs,
      kind,
      popularity: rand() ** 3, // few posts are very popular, most are not
      interests: [mainInterest],
    };

    if (kind === 'event') {
      const [title, text, location] = pick(CONTENT[mainInterest].events);
      const startsMs = Math.round((createdMs + int(1, 21 * 24) * HOUR) / 1800000) * 1800000;
      post.body = text;
      post.event = {
        title,
        location,
        startsAt: new Date(startsMs).toISOString(),
        endsAt: chance(0.7) ? new Date(startsMs + int(1, 4) * HOUR).toISOString() : null,
        cancelledAt: chance(0.05) ? between(createdMs, nowMs) : null,
      };
      if (org.interests.length > 1 && chance(0.3)) {
        post.interests = [...org.interests];
      }
    } else {
      post.body = chance(0.2) ? pick(GENERIC_TEXTS) : pick(CONTENT[mainInterest].texts);
      if (kind === 'picture') post.imageCount = int(1, 3);
    }
    posts.push(post);
  }

  // Behaviour: likes, shares, views and event registrations
  const likes = [];
  const shares = [];
  const views = [];
  const registrations = [];
  const likeCount = new Map();
  const shareCount = new Map();
  let shareSeq = 0;

  for (const post of posts) {
    for (let p = 0; p < profileDefs.length; p++) {
      const follows = orgFollows[p].has(post.orgIndex);
      const shared = post.interests.some((name) => profileDefs[p].interests.includes(name));

      const likeChance = Math.min(
        0.9,
        0.02 + 0.3 * post.popularity + (follows ? 0.15 : 0) + (shared ? 0.1 : 0),
      );
      const liked = chance(likeChance);
      const seen = liked || chance(0.15 + (follows ? 0.35 : 0) + (shared ? 0.1 : 0));
      if (!seen) continue;

      const seenMs = new Date(between(post.createdMs, nowMs)).getTime();
      views.push({
        post_id: post.id,
        profile_id: profileIds[p],
        seen_at: new Date(seenMs).toISOString(),
      });

      if (liked) {
        likes.push({
          post_id: post.id,
          profile_id: profileIds[p],
          created_at: between(seenMs, nowMs),
        });
        likeCount.set(post.id, (likeCount.get(post.id) ?? 0) + 1);

        if (chance(0.15)) {
          shares.push({
            id: seedId('share', ++shareSeq),
            post_id: post.id,
            profile_id: profileIds[p],
            created_at: between(seenMs, nowMs),
          });
          shareCount.set(post.id, (shareCount.get(post.id) ?? 0) + 1);
        }
      }

      if (post.event && !post.event.cancelledAt) {
        const signUpChance =
          0.03 + 0.15 * post.popularity + (shared ? 0.12 : 0) + (follows ? 0.15 : 0);
        if (chance(signUpChance)) {
          registrations.push({
            post_id: post.id,
            profile_id: profileIds[p],
            created_at: between(seenMs, nowMs),
          });
        }
      }
    }
  }

  const tables = [];
  const add = (table, rows, options) => tables.push({ table, rows, ...options });

  add(
    'profiles',
    profileDefs.map((p, i) => ({
      id: profileIds[i],
      display_name: p.name,
      programme: p.programme,
      bio: p.bio,
    })),
    { upsert: true },
  );
  add(
    'organizations',
    orgs.map((o) => ({
      id: o.id,
      name: o.name,
      description: o.description,
      category: o.category,
      color: o.color,
    })),
  );
  add(
    'organization_members',
    orgs.flatMap((o) =>
      o.members.map((memberIndex, n) => ({
        organization_id: o.id,
        profile_id: profileIds[memberIndex],
        role: n === 0 ? 'admin' : 'member',
        title: n === 0 ? 'Ordförande' : n === 1 && chance(0.5) ? 'Kassör' : null,
      })),
    ),
  );
  add(
    'profile_interests',
    profileDefs.flatMap((p, i) =>
      p.interests.map((name) => ({
        profile_id: profileIds[i],
        interest_id: interestIds.get(name),
      })),
    ),
  );
  add(
    'organization_interests',
    orgs.flatMap((o) =>
      o.interests.map((name) => ({ organization_id: o.id, interest_id: interestIds.get(name) })),
    ),
  );
  add(
    'organization_follows',
    orgFollows.flatMap((followed, p) =>
      [...followed].map((orgIndex) => ({
        profile_id: profileIds[p],
        organization_id: orgs[orgIndex].id,
      })),
    ),
  );
  add(
    'profile_follows',
    profileDefs.flatMap((_, p) =>
      sample(
        Array.from(profileDefs.keys()).filter((other) => other !== p),
        int(0, 6),
      ).map((other) => ({ follower_id: profileIds[p], followed_id: profileIds[other] })),
    ),
  );
  add(
    'posts',
    posts.map((post) => ({
      id: post.id,
      author_id: profileIds[post.authorIndex],
      organization_id: orgs[post.orgIndex].id,
      body: post.body,
      like_count: 0,
      share_count: 0,
      created_at: new Date(post.createdMs).toISOString(),
    })),
  );
  add(
    'events',
    posts
      .filter((post) => post.event)
      .map((post) => ({
        post_id: post.id,
        title: post.event.title,
        location: post.event.location,
        starts_at: post.event.startsAt,
        ends_at: post.event.endsAt,
        cancelled_at: post.event.cancelledAt,
      })),
  );
  add(
    'event_interests',
    posts
      .filter((post) => post.event)
      .flatMap((post) =>
        post.interests.map((name) => ({ post_id: post.id, interest_id: interestIds.get(name) })),
      ),
  );
  let imageSeq = 0;
  add(
    'post_images',
    posts
      .filter((post) => post.imageCount)
      .flatMap((post) =>
        Array.from({ length: post.imageCount }, (_, position) => ({
          id: seedId('image', ++imageSeq),
          post_id: post.id,
          url: `https://picsum.photos/seed/${post.id}-${position}/800/600`,
          position,
        })),
      ),
  );
  add('event_registrations', registrations);
  add('post_likes', likes);
  add('post_shares', shares);
  add('post_views', views);

  // Done last: if the database keeps these counters up to date with triggers, this is a no-op,
  // otherwise it makes sure like_count and share_count match the rows above.
  const countFixes = tables
    .find((t) => t.table === 'posts')
    .rows.map((row) => ({
      ...row,
      like_count: likeCount.get(row.id) ?? 0,
      share_count: shareCount.get(row.id) ?? 0,
    }));
  add('posts', countFixes, { upsert: true, label: 'posts (räknare)' });

  return tables;
}

// ---------------------------------------------------------------------------------------------
// Talking to Supabase
// ---------------------------------------------------------------------------------------------

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function createAdminClient() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url) fail('EXPO_PUBLIC_SUPABASE_URL saknas i .env.local.');
  if (!key) fail('SUPABASE_SECRET_KEY saknas i .env.local (secret key från Supabase > API Keys).');
  if (key.startsWith('sb_publishable_')) {
    fail('SUPABASE_SECRET_KEY är den publika nyckeln. Använd secret key.');
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function listSeedUsers(supabase) {
  const { data, error } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw new Error(`auth: ${error.message}`);
  return data.users.filter((u) => u.email?.startsWith('seed-') && u.email.endsWith(EMAIL_DOMAIN));
}

async function insertAll(supabase, tables) {
  for (const { table, rows, upsert, label } of tables) {
    for (let i = 0; i < rows.length; i += 500) {
      const chunk = rows.slice(i, i + 500);
      const query = supabase.from(table);
      const { error } = await (upsert ? query.upsert(chunk) : query.insert(chunk));
      if (error) throw new Error(`${table}: ${error.message}`);
    }
    console.log(`  ${(label ?? table).padEnd(24)} ${rows.length}`);
  }
}

async function reset(supabase) {
  const users = await listSeedUsers(supabase);
  const profileIds = users.map((u) => u.id);

  const remove = async (table, apply) => {
    const { error } = await apply(supabase.from(table).delete());
    if (error) throw new Error(`${table}: ${error.message}`);
    console.log(`  ${table}`);
  };
  const inRange = (column) => (query) => query.gte(column, ID_MIN).lte(column, ID_MAX);
  const forProfiles = (column) => (query) => query.in(column, profileIds);

  // Children first, so foreign keys never block a delete.
  for (const table of [
    'post_likes',
    'post_shares',
    'post_views',
    'post_images',
    'event_registrations',
    'event_interests',
    'events',
  ]) {
    await remove(table, inRange('post_id'));
  }
  await remove('posts', inRange('id'));

  for (const table of ['organization_members', 'organization_interests', 'organization_follows']) {
    await remove(table, inRange('organization_id'));
  }
  await remove('organizations', inRange('id'));

  if (profileIds.length > 0) {
    for (const table of [
      'post_likes',
      'post_shares',
      'post_views',
      'event_registrations',
      'profile_interests',
      'organization_members',
      'organization_follows',
    ]) {
      await remove(table, forProfiles('profile_id'));
    }
    await remove('profile_follows', forProfiles('follower_id'));
    await remove('profile_follows', forProfiles('followed_id'));
  }
  await remove('interests', inRange('id'));

  if (profileIds.length > 0) {
    await remove('profiles', forProfiles('id'));
    for (const id of profileIds) {
      const { error } = await supabase.auth.admin.deleteUser(id);
      if (error) throw new Error(`auth: ${error.message}`);
    }
    console.log(`  auth-användare           ${profileIds.length}`);
  }
}

// Reuses interests that already exist (names are unique) and creates the missing ones.
async function resolveInterests(supabase) {
  const { data, error } = await supabase.from('interests').select('id, name');
  if (error) throw new Error(`interests: ${error.message}`);
  const existing = new Map(data.map((row) => [row.name, row.id]));

  const ids = new Map();
  const missing = [];
  INTERESTS.forEach((name, i) => {
    if (existing.has(name)) {
      ids.set(name, existing.get(name));
    } else {
      ids.set(name, seedId('interest', i + 1));
      missing.push({ id: ids.get(name), name });
    }
  });
  if (missing.length > 0) {
    const { error: insertError } = await supabase.from('interests').insert(missing);
    if (insertError) throw new Error(`interests: ${insertError.message}`);
  }
  console.log(
    `  interests                ${missing.length} nya, ${ids.size - missing.length} fanns redan`,
  );
  return ids;
}

async function createUsers(supabase) {
  const ids = [];
  for (let i = 0; i < PROFILE_COUNT; i++) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: `seed-${i + 1}${EMAIL_DOMAIN}`,
      password: crypto.randomUUID(), // nobody logs in as these users
      email_confirm: true,
    });
    if (error) throw new Error(`auth: ${error.message}`);
    ids.push(data.user.id);
  }
  console.log(`  auth-användare           ${ids.length}`);
  return ids;
}

async function main() {
  if (DRY_RUN) {
    const profileIds = Array.from({ length: PROFILE_COUNT }, (_, i) => `profile-${i + 1}`);
    const interestIds = new Map(INTERESTS.map((name, i) => [name, seedId('interest', i + 1)]));
    console.log('\nTorrkörning, inget skrivs till databasen. Skulle läggas in:');
    for (const { table, rows, label } of buildData(profileIds, interestIds, new Date())) {
      console.log(`  ${(label ?? table).padEnd(24)} ${rows.length}`);
    }
    console.log('');
    return;
  }

  const supabase = createAdminClient();
  console.log(`\nMål: ${new URL(process.env.EXPO_PUBLIC_SUPABASE_URL).host}`);

  if (RESET) {
    console.log('\nTar bort seedad data:');
    await reset(supabase);
    console.log('\n✔ Klart.\n');
    return;
  }

  const { count, error } = await supabase
    .from('posts')
    .select('id', { count: 'exact', head: true })
    .gte('id', ID_MIN)
    .lte('id', ID_MAX);
  if (error) throw new Error(`posts: ${error.message}`);
  if (count > 0 || (await listSeedUsers(supabase)).length > 0) {
    fail('Seedad data finns redan. Kör "npm run seed -- --reset" först.');
  }

  console.log('\nLägger in data:');
  const interestIds = await resolveInterests(supabase);
  const profileIds = await createUsers(supabase);
  await insertAll(supabase, buildData(profileIds, interestIds, new Date()));
  console.log('\n✔ Klart. Ta bort datan igen med "npm run seed -- --reset".\n');
}

main().catch((err) => {
  fail(`${err.message}\n  Om något gick halvvägs: kör "npm run seed -- --reset" och försök igen.`);
});
