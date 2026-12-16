import { supabase } from '@/services/supabase';
import type { Post } from '@/types/posts';
import { formatEventDate, formatEventTime } from '@/utils/formatEventTime';

// PostgREST returns a single object for one-to-one relations and an array for one-to-many,
// and we do not have generated database types, so the shape is described by hand here.
type EventRow = {
  title: string;
  location: string | null;
  starts_at: string;
  ends_at: string | null;
  cancelled_at: string | null;
  event_interests: { interests: { name: string } | null }[];
};

type PostRow = {
  id: string;
  body: string;
  like_count: number;
  share_count: number;
  created_at: string;
  author_id: string;
  organization_id: string;
  author: { display_name: string; avatar_url: string | null } | null;
  organization: { name: string } | null;
  post_images: { url: string; position: number }[];
  events: EventRow | EventRow[] | null;
};

const POST_SELECT = `
  id, body, like_count, share_count, created_at, author_id, organization_id,
  author:profiles!author_id(display_name, avatar_url),
  organization:organizations!organization_id(name),
  post_images(url, position),
  events(title, location, starts_at, ends_at, cancelled_at, event_interests(interests(name)))
`;

function toPost(row: PostRow): Post {
  const base = {
    id: row.id,
    publishedAt: row.created_at,
    authorId: row.author_id,
    authorName: row.author?.display_name ?? 'Okänd',
    authorAvatarUrl: row.author?.avatar_url ?? null,
    organizationId: row.organization_id,
    organizationName: row.organization?.name ?? '',
    text: row.body,
    likeCount: row.like_count,
    shareCount: row.share_count,
  };

  const images = [...row.post_images].sort((a, b) => a.position - b.position);

  const event = Array.isArray(row.events) ? row.events[0] : row.events;
  if (event) {
    return {
      ...base,
      type: 'event',
      title: event.title,
      location: event.location ?? '',
      eventDate: formatEventDate(event.starts_at),
      time: formatEventTime(event.starts_at, event.ends_at),
      startsAt: event.starts_at,
      endsAt: event.ends_at ?? undefined,
      cancelledAt: event.cancelled_at ?? undefined,
      interests: event.event_interests.flatMap((ei) => (ei.interests ? [ei.interests.name] : [])),
      image: images.length > 0 ? { uri: images[0].url } : undefined,
    };
  }

  if (images.length > 0) {
    return { ...base, type: 'picture', imageUrl: images[0].url };
  }

  return { ...base, type: 'text' };
}

/** Fetches the newest posts, newest first. */
export async function fetchFeedPosts(limit = 50): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select(POST_SELECT)
    .order('created_at', { ascending: false })
    .limit(limit)
    .overrideTypes<PostRow[], { merge: false }>();

  if (error) throw new Error(error.message);
  return data.map(toPost);
}
