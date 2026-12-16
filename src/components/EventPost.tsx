import { Image, StyleSheet, Text, View } from 'react-native';

import { PostHeader } from '@/components/PostHeader';
import { colors } from '@/constants/colors';
import type { EventPost } from '@/types/posts';
import { SymbolView } from 'expo-symbols';

type Props = {
  post: EventPost;
  rounded?: boolean;
};

export function EventCard({ post, rounded = true }: Props) {
  return (
    <View style={[styles.card, !rounded && styles.square]}>
      <PostHeader post={post} />
      {post.image && <Image source={post.image} style={styles.image} resizeMode="cover" />}
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.text}>{post.text}</Text>
      <View style={styles.metaRow}>
        {/* <Text style={styles.metaBold}>{post.eventDate}</Text>
        <Text style={styles.metaBold}>{post.time}</Text>
        <Text style={styles.metaBold}>{post.location}</Text> */}
        <View style={styles.metaItem}>
          <SymbolView
            name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
            size={16}
            tintColor={colors.litesvart}
          />
          <Text style={styles.metaBold}>{post.eventDate}</Text>
        </View>
        <View style={styles.metaItem}>
          <SymbolView
            name={{ ios: 'clock', android: 'access_time', web: 'access_time' }}
            size={16}
            tintColor={colors.litesvart}
          />
          <Text style={styles.metaBold}>{post.time}</Text>
        </View>
        <View style={styles.metaItem}>
          <SymbolView
            name={{ ios: 'location', android: 'place', web: 'place' }}
            size={16}
            tintColor={colors.litesvart}
          />
          <Text style={styles.metaBold}>{post.location}</Text>
        </View>
      </View>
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
  title: {
    paddingHorizontal: 16,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 8,
    color: colors.litesvart,
  },
  text: {
    paddingHorizontal: 16,
    fontSize: 14,
    marginTop: 8,
    color: colors.litesvart,
  },
  metaRow: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 16,
  },
  metaBold: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.litesvart,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  image: {
    width: '100%',
    height: 350,
    marginTop: 12,
  },
});
