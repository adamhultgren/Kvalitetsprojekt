import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { colors } from '@/constants/colors';
import { getCurrentUser } from '@/services/account';
import {
  getAllInterests,
  getInterestIds,
  updateInterests,
  type Interest,
} from '@/services/profile';

export default function EditInterestsScreen() {
  const [userId, setUserId] = useState<string | null>(null);
  const [allInterests, setAllInterests] = useState<Interest[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const user = await getCurrentUser();
      const [interests, interestIds] = await Promise.all([
        getAllInterests(),
        getInterestIds(user.id),
      ]);
      setAllInterests(interests);
      setSelectedIds(interestIds);
      setUserId(user.id);
    };

    load().catch((error) => {
      console.error(error);
      Alert.alert('Det gick inte att hämta intressen');
    });
  }, []);

  const toggleInterest = (interestId: string) => {
    setSelectedIds((prev) =>
      prev.includes(interestId) ? prev.filter((id) => id !== interestId) : [...prev, interestId],
    );
  };

  const handleSave = async () => {
    if (!userId) return;

    setIsSaving(true);
    try {
      await updateInterests(userId, selectedIds);
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert('Det gick inte att spara');
    } finally {
      setIsSaving(false);
    }
  };

  const isDisabled = !userId || isSaving;

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable style={styles.saveButton} onPress={handleSave} disabled={isDisabled}>
              <Text style={[styles.saveText, isDisabled && styles.disabled]}>Spara</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.list}>
          {allInterests.map((interest, index) => {
            const isSelected = selectedIds.includes(interest.id);
            return (
              <Pressable
                key={interest.id}
                style={[styles.item, index > 0 && styles.separator]}
                onPress={() => toggleInterest(interest.id)}
              >
                <Text style={styles.itemText}>{interest.name}</Text>
                {isSelected && (
                  <SymbolView
                    name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                    size={18}
                    tintColor={colors.apples_tråkiga_standardblå}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ljusbakgrund,
  },
  container: {
    padding: 24,
    paddingBottom: 120,
  },
  list: {
    backgroundColor: colors.jättevit,
    borderRadius: 26,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
  },
  separator: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.pilgrå,
  },
  itemText: {
    fontSize: 17,
    color: colors.supersvart,
  },
  saveButton: {
    paddingHorizontal: 8,
  },
  saveText: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.apples_tråkiga_standardblå,
  },
  disabled: {
    opacity: 0.4,
  },
});
