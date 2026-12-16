import { ImageSourcePropType } from 'react-native';

export type PostBase = {
  id: string;
  publishedAt: string;
  authorName: string;
  organizationName: string;
  authorAvatarUrl: string | null;
  text: string;
  authorId?: string;
  organizationId?: string;
  likeCount?: number;
  shareCount?: number;
};

export type TextPost = PostBase & {
  type: 'text';
};

export type PicturePost = PostBase & {
  type: 'picture';
  imageUrl: string;
};

export type EventPost = PostBase & {
  type: 'event';
  title?: string;
  time: string;
  eventDate: string;
  location: string;
  image?: ImageSourcePropType;
  startsAt?: string;
  endsAt?: string;
  cancelledAt?: string;
  interests?: string[];
};

export type NewEvent = {
  title: string;
  text: string;
  imageUri: string;
  startsAt: string;
  location: string;
  organizationId: string | null;
  interests: string[];
};

export type Post = TextPost | PicturePost | EventPost;
