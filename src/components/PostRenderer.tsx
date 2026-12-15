import { EventCard } from '@/components/EventPost';
import { PostWithPicture } from '@/components/PostWithPicture';
import { PostWithText } from '@/components/PostWithText';
import type { Post } from '@/types/posts';

export function PostRenderer({ post, rounded = true }: { post: Post; rounded?: boolean }) {
  switch (post.type) {
    case 'text':
      return <PostWithText post={post} rounded={rounded} />;
    case 'picture':
      return <PostWithPicture post={post} rounded={rounded} />;
    case 'event':
      return <EventCard post={post} rounded={rounded} />;
  }
}
