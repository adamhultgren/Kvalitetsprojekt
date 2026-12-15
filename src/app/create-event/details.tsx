import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, Stack } from 'expo-router';

import { colors } from '@/constants/colors';
import { useEventDraft } from '@/hooks/useEventDraft';
import { getCurrentUser } from '@/services/account';
import { createEvent, getMyOrganizations, type MyOrganization } from '@/services/events';
import { getAllInterests, type Interest } from '@/services/profile';

// Step 2: title, description, time, place, organization and interests.
export default function EventDetailsScreen() {
  const { draft, updateDraft } = useEventDraft();
  const [userId, setUserId] = useState<string | null>(null);
  const [organizations, setOrganizations] = useState<MyOrganization[]>([]);
  const [allInterests, setAllInterests] = useState<Interest[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const user = await getCurrentUser();
      const [myOrganizations, interests] = await Promise.all([
        getMyOrganizations(user.id),
        getAllInterests(),
      ]);
      setOrganizations(myOrganizations);
      setAllInterests(interests);
      setUserId(user.id);
    };

    load().catch((error) => {
      console.error(error);
      Alert.alert('Det gick inte att hämta föreningar och intressen');
    });
  }, []);

  const toggleInterest = (interestId: string) => {
    updateDraft({
      interestIds: draft.interestIds.includes(interestId)
        ? draft.interestIds.filter((id) => id !== interestId)
        : [...draft.interestIds, interestId],
    });
  };

  const handlePublish = async () => {
    if (!userId) return;
    if (!draft.title.trim() || !draft.organizationId || !draft.startsAt) {
      Alert.alert('Fyll i titel, förening och starttid');
      return;
    }

    setIsSaving(true);
    try {
      await createEvent(userId, draft);
      router.dismissTo('/feed');
    } catch (error) {
      console.error(error);
      Alert.alert('Det gick inte att skapa eventet');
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
            <Pressable style={styles.headerButton} onPress={handlePublish} disabled={isDisabled}>
              <Text style={[styles.headerText, isDisabled && styles.disabled]}>Publicera</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="interactive"
      >
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Titel"
            value={draft.title}
            onChangeText={(title) => updateDraft({ title })}
          />
          <TextInput
            style={[styles.input, styles.separator]}
            placeholder="Beskrivning"
            multiline
            value={draft.description}
            onChangeText={(description) => updateDraft({ description })}
          />
          <TextInput
            style={[styles.input, styles.separator]}
            placeholder="Plats"
            value={draft.location}
            onChangeText={(location) => updateDraft({ location })}
          />
        </View>

        {/* TODO: date and time pickers for startsAt and endsAt, plus maxAttendees */}

        <Text style={styles.sectionTitle}>Förening</Text>
        <View style={styles.card}>
          {organizations.map((organization, index) => (
            <Pressable
              key={organization.id}
              style={[styles.row, index > 0 && styles.separator]}
              onPress={() => updateDraft({ organizationId: organization.id })}
            >
              <Text style={styles.rowText}>{organization.name}</Text>
              {draft.organizationId === organization.id && <Text style={styles.headerText}>✓</Text>}
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Intressen</Text>
        <View style={styles.card}>
          {allInterests.map((interest, index) => (
            <Pressable
              key={interest.id}
              style={[styles.row, index > 0 && styles.separator]}
              onPress={() => toggleInterest(interest.id)}
            >
              <Text style={styles.rowText}>{interest.name}</Text>
              {draft.interestIds.includes(interest.id) && <Text style={styles.headerText}>✓</Text>}
            </Pressable>
          ))}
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
    gap: 12,
  },
  headerButton: {
    paddingHorizontal: 8,
  },
  headerText: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.apples_tråkiga_standardblå,
  },
  disabled: {
    opacity: 0.4,
  },
  card: {
    backgroundColor: colors.jättevit,
    borderRadius: 26,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
  },
  input: {
    minHeight: 52,
    fontSize: 17,
    color: colors.supersvart,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.supersvart,
    marginTop: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
  },
  rowText: {
    fontSize: 17,
    color: colors.supersvart,
  },
  separator: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.pilgrå,
  },
});
