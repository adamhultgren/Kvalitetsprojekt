import { ActivityIndicator, FlatList, StyleSheet, Text } from 'react-native';
import { PostRenderer } from '@/components/PostRenderer';
import { colors } from '@/constants/colors';
import { useFeedPosts } from '@/hooks/useFeedPosts';

export default function FeedScreen() {
  const { posts, loading, refreshing, error, refresh } = useFeedPosts();

  return (
    <FlatList
      data={posts}
      keyExtractor={(post) => post.id}
      renderItem={({ item }) => <PostRenderer post={item} />}
      style={styles.screen}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
      refreshing={refreshing}
      onRefresh={refresh}
      ListEmptyComponent={
        loading ? (
          <ActivityIndicator style={styles.status} />
        ) : (
          <Text style={styles.status}>{error ?? 'Inga inlägg ännu'}</Text>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bakgrundsgrå,
  },
  container: {
    padding: 12,
  },
  status: {
    marginTop: 48,
    textAlign: 'center',
    color: colors.supersvart,
  },
});
