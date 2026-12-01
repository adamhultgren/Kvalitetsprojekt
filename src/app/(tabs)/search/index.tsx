import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';

import { SearchResultRow } from '@/components/SearchResultRow';
import { colors } from '@/constants/colors';
import type { SearchEntry } from '@/types/search';

// Placeholder. Ersätt med den inloggade användarens sökhistorik sen
const INITIAL_RECENT: SearchEntry[] = [
  {
    id: '1',
    name: 'Karolina Utsi',
    organizationName: 'Ingenjörer utan gränser Umeå',
    organizationColor: '#7FC8A0',
    avatarUrl: null,
  },
  {
    id: '2',
    name: 'Lovisa Landberg',
    organizationName: 'Uniaden',
    organizationColor: '#D8281E',
    avatarUrl: null,
  },
];

// Placeholder. Ersätt med förslag från databasen sen
const PLACEHOLDER_SUGGESTIONS: SearchEntry[] = [
  ...INITIAL_RECENT,
  {
    id: '3',
    name: 'Namn Efternamn',
    organizationName: 'Ensamhetsföreningen',
    organizationColor: colors.apples_tråkiga_standardblå,
    avatarUrl: null,
  },
];

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState(INITIAL_RECENT);

  const trimmedQuery = query.trim().toLowerCase();
  const isTyping = trimmedQuery.length > 0;

  // Bara för att UI:t ska kunna visas. Riktig sökning kommer med databasen
  const suggestions = PLACEHOLDER_SUGGESTIONS.filter((entry) =>
    entry.name.toLowerCase().includes(trimmedQuery),
  );

  return (
    <>
      {/* iOS egen sökruta i headern. På iOS 26 får den liquid glass automatiskt */}
      <Stack.Screen
        options={{
          title: 'Sök',
          headerSearchBarOptions: {
            placeholder: 'Sök',
            placement: 'stacked',
            hideWhenScrolling: false,
            autoCapitalize: 'none',
            onChangeText: (event) => setQuery(event.nativeEvent.text),
            onCancelButtonPress: () => setQuery(''),
          },
        }}
      />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {isTyping ? (
          <View style={styles.list}>
            {suggestions.length > 0 ? (
              suggestions.map((entry) => <SearchResultRow key={entry.id} entry={entry} />)
            ) : (
              <Text style={styles.emptyText}>Inga förslag</Text>
            )}
          </View>
        ) : (
          recent.length > 0 && (
            <View style={styles.list}>
              <Text style={styles.sectionTitle}>Senaste</Text>
              {recent.map((entry) => (
                <SearchResultRow
                  key={entry.id}
                  entry={entry}
                  onRemove={() => setRecent((prev) => prev.filter((item) => item.id !== entry.id))}
                />
              ))}
            </View>
          )
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bakgrundsgrå,
  },
  container: {
    paddingBottom: 120,
  },
  list: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.supersvart,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  emptyText: {
    fontSize: 17,
    color: colors.dämpadText,
    textAlign: 'center',
    paddingTop: 16,
  },
});
