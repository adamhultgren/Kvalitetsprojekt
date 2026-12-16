import { StyleSheet, Text, View } from 'react-native';
import { PostHeader } from '@/components/PostHeader';
import { colors } from '@/constants/colors';
import type { TextPost } from '@/types/posts';

type Props = {
  post: TextPost;
  rounded?: boolean;
};

export function PostWithText({ post, rounded = true }: Props) {
  return (
    <View style={[styles.card, !rounded && styles.square]}>
      <PostHeader post={post} />
      <Text style={styles.text}>{post.text}</Text>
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
    fontFamily: 'SF Pro Text',
    paddingHorizontal: 16,
    fontSize: 14,
    marginTop: 8,
    color: colors.litesvart,
  },
});
