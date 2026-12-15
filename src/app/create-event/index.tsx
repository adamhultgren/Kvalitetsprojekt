import { Alert, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';

import { GlassButton } from '@/components/GlassButton';
import { ModalTopBar } from '@/components/ModalTopBar';
import { colors } from '@/constants/colors';
import { useEventDraft } from '@/hooks/useEventDraft';
import { pickEventImage } from '@/services/events';

// Step 1: pick one image for the event.
export default function PickImageScreen() {
  const { draft, updateDraft } = useEventDraft();
  const { width } = useWindowDimensions();
  const size = width * 0.75;

  const handlePickImage = async () => {
    try {
      const image = await pickEventImage();
      if (image) updateDraft({ image });
    } catch (error) {
      console.error(error);
      Alert.alert('Det gick inte att välja bild');
    }
  };

  return (
    <View style={styles.screen}>
      <ModalTopBar
        left={
          <GlassButton
            icon={{ ios: 'xmark', android: 'close', web: 'close' }}
            accessibilityLabel="Avbryt"
            onPress={() => router.back()}
          />
        }
        right={<GlassButton label="Nästa" onPress={() => router.push('/create-event/details')} />}
      />

      <Pressable style={styles.content} onPress={handlePickImage}>
        {draft.image ? (
          <Image source={{ uri: draft.image.uri }} style={{ width: size, height: size }} />
        ) : (
          <View style={[styles.placeholder, { width: size, height: size }]}>
            <Text style={styles.placeholderText}>Tryck för att välja bild</Text>
          </View>
        )}
        {draft.image && <Text style={styles.link}>Byt bild</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.jättevit,
  },
  content: {
    alignItems: 'center',
    gap: 16,
    marginTop: 24,
  },
  placeholder: {
    backgroundColor: colors.bakgrundsgrå,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 15,
    color: colors.dämpadText,
  },
  link: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.apples_tråkiga_standardblå,
  },
});
