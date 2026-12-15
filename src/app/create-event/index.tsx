import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

import { colors } from '@/constants/colors';
import { useEventDraft } from '@/hooks/useEventDraft';

// Step 1: pick images for the event.
export default function PickImagesScreen() {
  const { draft, updateDraft } = useEventDraft();

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      orderedSelection: true,
      selectionLimit: 10,
      quality: 0.7,
    });
    if (result.canceled) return;

    updateDraft({
      images: result.assets.map((asset) => ({ uri: asset.uri, mimeType: asset.mimeType ?? null })),
    });
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable style={styles.headerButton} onPress={() => router.back()}>
              <Text style={styles.headerText}>Avbryt</Text>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable
              style={styles.headerButton}
              onPress={() => router.push('/create-event/details')}
            >
              <Text style={styles.headerText}>Nästa</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        contentInsetAdjustmentBehavior="automatic"
      >
        <Pressable style={styles.pickButton} onPress={pickImages}>
          <Text style={styles.headerText}>
            {draft.images.length > 0 ? 'Välj andra bilder' : 'Välj bilder'}
          </Text>
        </Pressable>

        {/* TODO: design the preview (carousel, reorder, remove) */}
        <View style={styles.grid}>
          {draft.images.map((image) => (
            <Image key={image.uri} source={{ uri: image.uri }} style={styles.thumbnail} />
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
    gap: 16,
  },
  headerButton: {
    paddingHorizontal: 8,
  },
  headerText: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.apples_tråkiga_standardblå,
  },
  pickButton: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 26,
    borderCurve: 'continuous',
    backgroundColor: colors.jättevit,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  thumbnail: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },
});
