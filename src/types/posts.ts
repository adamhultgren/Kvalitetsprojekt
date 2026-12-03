import { ImageSourcePropType } from 'react-native';

export type PostBase = {
  id: string;
  publishedAt: string;
  authorName: string;
  organizationName: string;
  authorAvatarUrl: string | null;
  text: string;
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
};

export type Post = TextPost | PicturePost | EventPost;
