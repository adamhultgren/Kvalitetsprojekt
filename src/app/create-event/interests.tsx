import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet } from 'react-native';

import { CheckList } from '@/components/CheckList';
import { colors } from '@/constants/colors';
import { useEventDraft } from '@/hooks/useEventDraft';
import { getAllInterests, type Interest } from '@/services/profile';

// Interests the event is tagged with, so it shows up for the right people.
export default function PickInterestsScreen() {
  const { draft, updateDraft } = useEventDraft();
  const [interests, setInterests] = useState<Interest[] | null>(null);

  useEffect(() => {
    getAllInterests()
      .then(setInterests)
      .catch((error) => {
        console.error(error);
        Alert.alert('Det gick inte att hämta intressen');
      });
  }, []);

  const toggleInterest = (id: string) => {
    updateDraft({
      interestIds: draft.interestIds.includes(id)
        ? draft.interestIds.filter((selected) => selected !== id)
        : [...draft.interestIds, id],
    });
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
    >
      {interests === null ? (
        <ActivityIndicator />
      ) : (
        <CheckList items={interests} selectedIds={draft.interestIds} onToggle={toggleInterest} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ljusbakgrund,
  },
  container: {
    padding: 20,
    paddingBottom: 60,
  },
});
