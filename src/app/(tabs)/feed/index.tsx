import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { PostRenderer } from '@/components/PostRenderer';
import { colors } from '@/constants/colors';
import { useFeedPosts } from '@/hooks/useFeedPosts';

export default function FeedScreen() {
  const { posts, loading, refreshing, error, refresh } = useFeedPosts();

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              style={styles.headerButton}
              onPress={() => router.push('/create-event')}
              accessibilityLabel="Skapa event"
            >
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                size={22}
                tintColor={colors.apples_tråkiga_standardblå}
              />
            </Pressable>
          ),
        }}
      />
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
    </>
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
  headerButton: {
    paddingHorizontal: 8,
  },
});
