import { StyleSheet, Text, View } from 'react-native';
import { PostHeader } from '@/components/PostHeader';
import { colors } from '@/constants/colors';
import type { TextPost } from '@/types/posts';

type Props = {
  post: TextPost;
};

export function PostWithText({ post }: Props) {
  return (
    <View style={styles.card}>
      <PostHeader post={post} />
      <Text style={styles.text}>{post.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.jättevit,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
    borderRadius: 15,
  },
  text: {
    fontSize: 14,
    marginTop: 8,
  },
});
