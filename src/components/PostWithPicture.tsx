import { Image, StyleSheet, Text, View } from 'react-native';

import { PostHeader } from '@/components/PostHeader';
import { colors } from '@/constants/colors';
import type { PicturePost } from '@/types/posts';

type Props = {
  post: PicturePost;
  rounded?: boolean;
};

export function PostWithPicture({ post, rounded = true }: Props) {
  return (
    <View style={[styles.card, !rounded && styles.square]}>
      <PostHeader post={post} />
      <Text style={styles.text}>{post.text}</Text>
      <Image source={{ uri: post.imageUrl }} style={styles.image} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.jättevit,
    // paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 7,
    borderRadius: 15,
  },
  square: {
    borderRadius: 0,
  },
  text: {
    paddingHorizontal: 16,
    fontSize: 14,
    marginTop: 8,
    color: colors.litesvart,
  },
  image: {
    width: '100%',
    height: 200,
    marginTop: 12,
  },
});
