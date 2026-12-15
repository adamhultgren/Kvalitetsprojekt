import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { supabase } from '@/services/supabase';

export default function RootLayout() {
  useEffect(() => {
    const signInTestUser = async () => {
      const email = process.env.EXPO_PUBLIC_DEV_EMAIL;
      const password = process.env.EXPO_PUBLIC_DEV_PASSWORD;
      if (!__DEV__ || !email || !password) return;

      const { data } = await supabase.auth.getSession();
      if (data.session) return;

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) console.error(error);
    };

    signInTestUser();
  }, []);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="create-event" options={{ presentation: 'modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
