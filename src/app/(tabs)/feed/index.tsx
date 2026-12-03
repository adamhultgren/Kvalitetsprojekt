import { FlatList, StyleSheet } from 'react-native';
import { PostRenderer } from '@/components/PostRenderer';
import { colors } from '@/constants/colors';
import type { Post } from '@/types/posts';

// Placeholder för att kunna testa tidsstämplarna. Tas bort när vi hämtar från databasen
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60 * 1000).toISOString();

const PLACEHOLDER_POSTS: Post[] = [
  {
    id: '1',
    type: 'text',
    authorName: 'Namn Efternamn',
    organizationName: 'Ensamhetsföreningen',
    authorAvatarUrl: null,
    text: 'Jag vill ha sällskap, kom och säg hej',
    publishedAt: minutesAgo(5),
  },
  {
    id: '2',
    type: 'event',
    authorName: 'Adam Hultgren',
    organizationName: 'Ensamhetsföreningen',
    authorAvatarUrl: null,
    title: 'Kolmårdens djurpark',
    text: 'Är på bussen på väg till kolmårdens djurpark',
    publishedAt: minutesAgo(3 * 24 * 60),
    time: '12:00 - 16:00',
    eventDate: '12 Januari',
    location: 'Bussen',
  },
  {
    id: '3',
    type: 'event',
    authorName: 'Karolina Utsi',
    organizationName: 'Ingenjörer utan gränser',
    authorAvatarUrl: null,
    title: 'Slay or no?',
    text: 'Vad tycker ni om detta?',
    time: '12:00 - 16:00',
    eventDate: '12 Januari',
    location: 'Biblioteket',
    image: require('@/assets/images/banner_placeholder.png'),
    publishedAt: minutesAgo(10),
  },
];

export default function FeedScreen() {
  const posts = PLACEHOLDER_POSTS;
  return (
    <FlatList
      data={posts}
      keyExtractor={(post) => post.id}
      renderItem={({ item }) => <PostRenderer post={item} />}
      style={styles.screen}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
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
});
