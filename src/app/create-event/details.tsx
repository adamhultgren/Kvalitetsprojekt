import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { SymbolView } from 'expo-symbols';

import { FormRow } from '@/components/FormRow';
import { GlassButton } from '@/components/GlassButton';
import { ModalTopBar } from '@/components/ModalTopBar';
import { colors } from '@/constants/colors';
import { useEventDraft } from '@/hooks/useEventDraft';
import { getCurrentUser } from '@/services/account';
import { createEvent } from '@/services/events';
import { getProfile } from '@/services/profile';
import { formatClock, formatShortDate } from '@/utils/formatEventTime';

type Author = {
  id: string;
  name: string | null;
  avatarUrl: string | null;
};

type OpenPicker = 'date' | 'time' | null;

// The next whole hour, used until the user picks a time.
function nextWholeHour(): Date {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  return date;
}

// Step 2: organization, date, time, place, interests, title and description.
export default function EventDetailsScreen() {
  const { draft, updateDraft } = useEventDraft();
  const [author, setAuthor] = useState<Author | null>(null);
  const [openPicker, setOpenPicker] = useState<OpenPicker>(null);
  const [isSaving, setIsSaving] = useState(false);

  const startsAt = draft.startsAt ?? nextWholeHour();

  useEffect(() => {
    const load = async () => {
      const user = await getCurrentUser();
      const profile = await getProfile(user.id);
      setAuthor({ id: user.id, name: profile.name, avatarUrl: profile.avatarUrl });
    };

    load().catch((error) => {
      console.error(error);
      Alert.alert('Det gick inte att hämta din profil');
    });
  }, []);

  // The date picker only changes the day and the time picker only the clock.
  const setDate = (picked: Date) => {
    const next = new Date(startsAt);
    next.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
    updateDraft({ startsAt: next });
  };

  const setTime = (picked: Date) => {
    const next = new Date(startsAt);
    next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
    updateDraft({ startsAt: next });
  };

  // iOS shows the picker inside the row, Android opens a system dialog.
  const togglePicker = (picker: 'date' | 'time') => {
    if (!draft.startsAt) updateDraft({ startsAt });

    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: startsAt,
        mode: picker,
        is24Hour: true,
        minimumDate: picker === 'date' ? new Date() : undefined,
        onValueChange: (_event, picked) => (picker === 'date' ? setDate(picked) : setTime(picked)),
      });
      return;
    }
    setOpenPicker((current) => (current === picker ? null : picker));
  };

  const handlePublish = async () => {
    if (!author) return;
    if (!draft.title.trim() || !draft.organizationId || !draft.startsAt) {
      Alert.alert('Nästan klart', 'Fyll i titel, organisation, datum och tid.');
      return;
    }

    setIsSaving(true);
    try {
      await createEvent(author.id, draft);
      router.dismissTo('/feed');
    } catch (error) {
      console.error(error);
      Alert.alert('Det gick inte att skapa eventet');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ModalTopBar
        left={<GlassButton label="Tillbaka" onPress={() => router.back()} />}
        right={
          <GlassButton
            label={isSaving ? 'Delar…' : 'Dela'}
            onPress={handlePublish}
            disabled={!author || isSaving}
          />
        }
      />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
      >
        <Text style={styles.title}>Nytt event</Text>

        <View style={styles.author}>
          {author?.avatarUrl ? (
            <Image source={{ uri: author.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <SymbolView
                name={{ ios: 'person.fill', android: 'person', web: 'person' }}
                size={22}
                tintColor={colors.pilgrå}
              />
            </View>
          )}
          <Text style={styles.authorName}>{author?.name ?? ''}</Text>
        </View>

        {draft.image && <Image source={{ uri: draft.image.uri }} style={styles.image} />}

        <View style={styles.rows}>
          <FormRow
            icon={{ ios: 'person.2', android: 'group', web: 'group' }}
            label="Organisation"
            value={draft.organizationName ?? '…'}
            showChevron
            onPress={() => router.push('/create-event/organization')}
          />
          <FormRow
            icon={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
            label="Datum"
            value={draft.startsAt ? formatShortDate(draft.startsAt) : 'Välj'}
            isActive={openPicker === 'date'}
            onPress={() => togglePicker('date')}
          >
            {openPicker === 'date' && (
              <DateTimePicker
                value={startsAt}
                mode="date"
                display="inline"
                locale="sv-SE"
                accentColor={colors.apples_tråkiga_standardblå}
                minimumDate={new Date()}
                onValueChange={(_event, picked) => setDate(picked)}
                style={styles.picker}
              />
            )}
          </FormRow>
          <FormRow
            icon={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
            label="Tid"
            value={draft.startsAt ? formatClock(draft.startsAt) : 'Välj'}
            isActive={openPicker === 'time'}
            onPress={() => togglePicker('time')}
          >
            {openPicker === 'time' && (
              <DateTimePicker
                value={startsAt}
                mode="time"
                display="spinner"
                locale="sv-SE"
                minuteInterval={5}
                onValueChange={(_event, picked) => setTime(picked)}
                style={styles.picker}
              />
            )}
          </FormRow>
          <FormRow
            icon={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
            label="Plats"
            value={draft.location || '…'}
            showChevron
            onPress={() => router.push('/create-event/location')}
          />
          <FormRow
            icon={{ ios: 'tag', android: 'sell', web: 'sell' }}
            label="Intressen"
            value={draft.interestIds.length > 0 ? `${draft.interestIds.length} valda` : '…'}
            showChevron
            onPress={() => router.push('/create-event/interests')}
          />
        </View>

        <Text style={styles.sectionTitle}>Lägg till titel</Text>
        <TextInput
          style={styles.input}
          placeholder="Titel..."
          placeholderTextColor={colors.inaktivText}
          value={draft.title}
          onChangeText={(title) => updateDraft({ title })}
        />

        <Text style={styles.sectionTitle}>Lägg till beskrivning</Text>
        <TextInput
          style={[styles.input, styles.description]}
          placeholder="Beskrivning..."
          placeholderTextColor={colors.inaktivText}
          multiline
          value={draft.description}
          onChangeText={(description) => updateDraft({ description })}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ljusbakgrund,
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 60,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    color: colors.supersvart,
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarFallback: {
    backgroundColor: colors.chipgrå,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorName: {
    fontSize: 15,
    color: colors.supersvart,
  },
  image: {
    width: 150,
    height: 150,
    alignSelf: 'center',
    marginTop: 16,
    backgroundColor: colors.bakgrundsgrå,
  },
  rows: {
    gap: 10,
    marginTop: 24,
  },
  picker: {
    alignSelf: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.supersvart,
    marginTop: 20,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.jättevit,
    borderRadius: 26,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.supersvart,
  },
  description: {
    minHeight: 150,
    paddingTop: 16,
    textAlignVertical: 'top',
  },
});
