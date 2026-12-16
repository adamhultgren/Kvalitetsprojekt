import { Image, StyleSheet, Text, View } from 'react-native';

import { PostMenuButton } from '@/components/PostMenuButton';
import { colors } from '@/constants/colors';
import type { PostBase } from '@/types/posts';
import { formatTimeAgo } from '@/utils/formatTimeAgo';

type Props = {
  post: PostBase;
};

export function PostHeader({ post }: Props) {
  return (
    <View style={styles.authorRow}>
      {post.authorAvatarUrl ? (
        <Image source={{ uri: post.authorAvatarUrl }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarPlaceholder]} />
      )}
      <View style={styles.textColumn}>
        <Text style={styles.authorName}>
          {post.authorName}
          <Text style={styles.publishedDate}> · {formatTimeAgo(post.publishedAt)}</Text>
        </Text>
        <Text style={styles.organizationName}>{post.organizationName}</Text>
      </View>
      <PostMenuButton />
    </View>
  );
}

const styles = StyleSheet.create({
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarPlaceholder: {
    backgroundColor: colors.bakgrundsgrå,
  },
  textColumn: {
    flexShrink: 1,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '500',
  },
  publishedDate: {
    fontSize: 14,
    color: colors.litesvart,
    opacity: 0.6,
  },
  organizationName: {
    fontSize: 13,
    color: colors.apples_tråkiga_standardblå,
    fontWeight: '500',
  },
});
