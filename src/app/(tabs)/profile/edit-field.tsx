import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { colors } from '@/constants/colors';
import { getCurrentUser, updateEmail, updatePassword } from '@/services/account';
import { getProfile, updateProfile } from '@/services/profile';

type Field = 'name' | 'bio' | 'email' | 'password';

const TITLES: Record<Field, string> = {
  name: 'Namn',
  bio: 'Biografi',
  email: 'Mail',
  password: 'Lösenord',
};

export default function EditFieldScreen() {
  const { field } = useLocalSearchParams<{ field: Field }>();
  const [value, setValue] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const user = await getCurrentUser();
      if (field === 'email') setValue(user.email ?? '');
      if (field === 'name' || field === 'bio') {
        const profile = await getProfile(user.id);
        setValue(profile[field] ?? '');
      }
      setIsReady(true);
    };

    load().catch((error) => {
      console.error(error);
      Alert.alert('Det gick inte att hämta profilen');
    });
  }, [field]);

  const save = async () => {
    const user = await getCurrentUser();
    switch (field) {
      case 'name':
        await updateProfile(user.id, { display_name: value.trim() });
        break;
      case 'bio':
        await updateProfile(user.id, { bio: value.trim() });
        break;
      case 'email':
        if (!(await updateEmail(value.trim()))) {
          Alert.alert('Bekräfta din nya mail', 'Följ länken som skickats till din mail.');
        }
        break;
      case 'password':
        await updatePassword(value);
        break;
    }
  };

  const handleSave = async () => {
    if (field !== 'bio' && !value.trim()) {
      Alert.alert('Fältet får inte vara tomt');
      return;
    }
    if (field === 'password' && value !== confirmation) {
      Alert.alert('Lösenorden matchar inte');
      return;
    }

    setIsSaving(true);
    try {
      await save();
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert('Det gick inte att spara');
    } finally {
      setIsSaving(false);
    }
  };

  const isDisabled = !isReady || isSaving;
  const isPassword = field === 'password';

  return (
    <>
      <Stack.Screen
        options={{
          title: TITLES[field],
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
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          style={[styles.input, field === 'bio' && styles.multiline]}
          value={value}
          onChangeText={setValue}
          editable={!isDisabled}
          multiline={field === 'bio'}
          secureTextEntry={isPassword}
          keyboardType={field === 'email' ? 'email-address' : 'default'}
          autoCapitalize={field === 'email' || isPassword ? 'none' : 'sentences'}
          placeholder={isPassword ? 'Nytt lösenord' : TITLES[field]}
          clearButtonMode="while-editing"
        />
        {isPassword && (
          <TextInput
            style={styles.input}
            value={confirmation}
            onChangeText={setConfirmation}
            editable={!isDisabled}
            secureTextEntry
            autoCapitalize="none"
            placeholder="Upprepa lösenordet"
            clearButtonMode="while-editing"
          />
        )}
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
    gap: 12,
    padding: 20,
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
  multiline: {
    minHeight: 140,
    textAlignVertical: 'top',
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
