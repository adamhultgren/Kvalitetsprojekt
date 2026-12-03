import { Stack } from 'expo-router';

import { colors } from '@/constants/colors';

export default function ProfileLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Profil', headerShown: false }} />
      <Stack.Screen
        name="edit"
        options={{
          title: '',
          headerTransparent: true,
          headerTintColor: colors.jättevit,
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
      <Stack.Screen name="edit-field" />
      <Stack.Screen name="edit-interests" options={{ title: 'Intressen' }} />
    </Stack>
  );
}
