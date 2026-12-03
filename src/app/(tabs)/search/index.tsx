import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';

import { SearchResultRow } from '@/components/SearchResultRow';
import { colors } from '@/constants/colors';
import { useSearch } from '@/hooks/useSearch';
import { useSearchData } from '@/hooks/useSearchData';
import type { ResultItem } from '@/types/search';

function renderResult(item: ResultItem) {
  switch (item.type) {
    case 'organization':
      return (
        <SearchResultRow
          key={item.key}
          title={item.data.name}
          imageUrl={item.data.logoUrl}
          // Saknar att den är klickbar och att användaren kan navigera till föreningens profil
          // Ska implementeras!!!
        />
      );
    case 'person':
      return (
        <SearchResultRow
          key={item.key}
          title={item.data.displayName}
          subtitle={item.data.programme}
          imageUrl={item.data.avatarUrl}
          // Saknar att den är klickbar och att användaren kan navigera till personens profil
          // Ska implementeras!!!
        />
      );
    case 'post':
      // Ska bytas ut mot en komponent som visar ett event/inlägg
      return (
        <View key={item.key} style={styles.postResult}>
          <Text style={styles.postTitle}>{item.data.title}</Text>
          {item.data.organization?.name && (
            <Text
              style={[
                styles.postSubtitle,
                { color: item.data.organization.color ?? colors.dämpadText },
              ]}
            >
              {item.data.organization.name}
            </Text>
          )}
        </View>
      );
  }
}

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const { data, loading, error } = useSearchData();
  const results = useSearch(data, query);

  // Fuse söker först från 2 tecken
  const hasQuery = query.trim().length >= 2;
  const showEmpty = hasQuery && !loading && !error && results.length === 0;

  return (
    <>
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
        <View style={styles.list}>
          {!hasQuery && (
            <Text style={styles.emptyText}>Sök efter föreningar, event och personer</Text>
          )}
          {hasQuery && loading && <ActivityIndicator />}
          {hasQuery && error && <Text style={styles.emptyText}>Kunde inte ladda sökdata</Text>}
          {hasQuery && results.map(renderResult)}
          {showEmpty && <Text style={styles.emptyText}>Inga förslag</Text>}
        </View>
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
  emptyText: {
    fontSize: 17,
    color: colors.dämpadText,
    textAlign: 'center',
    paddingTop: 16,
  },
  postResult: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  postTitle: {
    fontSize: 16,
    color: colors.dämpadText,
  },
  postSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
});
