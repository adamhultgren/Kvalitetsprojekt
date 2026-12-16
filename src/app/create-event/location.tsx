import { StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';

import { colors } from '@/constants/colors';
import { useEventDraft } from '@/hooks/useEventDraft';

// Where the event takes place. Free text for now (could become a map search later).
export default function PickLocationScreen() {
  const { draft, updateDraft } = useEventDraft();

  return (
    <View style={styles.screen}>
      <TextInput
        style={styles.input}
        placeholder="Plats, t.ex. Biblioteket"
        placeholderTextColor={colors.inaktivText}
        value={draft.location}
        onChangeText={(location) => updateDraft({ location })}
        onSubmitEditing={() => router.back()}
        returnKeyType="done"
        autoFocus
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.ljusbakgrund,
  },
  input: {
    backgroundColor: colors.jättevit,
    borderRadius: 26,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
    paddingVertical: 14,
    fontSize: 17,
    color: colors.supersvart,
  },
});
