import { Stack } from 'expo-router';

import { EventDraftProvider } from '@/hooks/useEventDraft';

export default function CreateEventLayout() {
  return (
    <EventDraftProvider>
      <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
        {/* The two main steps draw their own top bar with glass buttons */}
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="details" options={{ headerShown: false }} />
        <Stack.Screen name="organization" options={{ title: 'Organisation' }} />
        <Stack.Screen name="location" options={{ title: 'Plats' }} />
        <Stack.Screen name="interests" options={{ title: 'Intressen' }} />
      </Stack>
    </EventDraftProvider>
  );
}
