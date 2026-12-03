import { Image, StyleSheet, Text, View } from 'react-native';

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
      {post.image && <Image source={post.image} style={styles.image} resizeMode="cover" />}
      <Text style={styles.title}>{post.title}</Text>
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
    borderRadius: 15,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
  },
  text: {
    fontSize: 14,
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
  image: {
    width: '100%',
    height: 350,
    marginTop: 12,
  },
});
