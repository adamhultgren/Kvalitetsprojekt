import { Stack } from 'expo-router';

import { EventDraftProvider } from '@/hooks/useEventDraft';

export default function CreateEventLayout() {
  return (
    <EventDraftProvider>
      <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
        <Stack.Screen name="index" options={{ title: 'Välj bilder' }} />
        <Stack.Screen name="details" options={{ title: 'Nytt event' }} />
      </Stack>
    </EventDraftProvider>
  );
}
