// Vad en användare kan söka på i appen.
// Innehåller just nu organisation/förening, personer och event/inlägg.

export type Organization = {
  id: string;
  name: string;
  logoUrl: string | null;
  color: string | null;
};

export type Person = {
  id: string;
  displayName: string;
  programme: string | null;
  avatarUrl: string | null;
};

export type EventPost = {
  id: string; // = posts.id = events.post_id
  title: string;
  location: string | null;
  startsAt: string;
  author: { id: string; displayName: string; avatarUrl: string | null };
  organization: {
    id: string;
    name: string;
    logoUrl: string | null;
    color?: string | null;
  } | null;
};

export type SearchData = {
  organizations: Organization[];
  people: Person[];
  posts: EventPost[];
};

export type ResultItem =
  | { type: 'organization'; key: string; data: Organization }
  | { type: 'person'; key: string; data: Person }
  | { type: 'post'; key: string; data: EventPost };
