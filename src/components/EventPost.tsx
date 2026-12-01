import { StyleSheet, Text, View } from 'react-native';

import { PostHeader } from '@/components/PostHeader';
import { colors } from '@/constants/colors';
import type { EventPost } from '@/types/posts';

type Props = {
  post: EventPost;
};

export function EventCard({ post }: Props) {
  return (
    <View style={styles.card}>
      <PostHeader post={post} />
      <Text style={styles.text}>{post.text}</Text>
      <View style={styles.metaRow}>
        <Text style={styles.metaBold}>{post.eventDate}</Text>
        <Text style={styles.metaBold}>{post.time}</Text>
        <Text style={styles.metaBold}>{post.location}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.jättevit,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    marginTop: 8,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 16,
  },
  metaBold: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.supersvart,
  },
});
