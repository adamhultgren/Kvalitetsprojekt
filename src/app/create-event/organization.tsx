import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

import { CheckList } from '@/components/CheckList';
import { colors } from '@/constants/colors';
import { useEventDraft } from '@/hooks/useEventDraft';
import { getCurrentUser } from '@/services/account';
import { getMyOrganizations, type MyOrganization } from '@/services/events';

// Pick which of the user's organizations the event belongs to.
export default function PickOrganizationScreen() {
  const { draft, updateDraft } = useEventDraft();
  const [organizations, setOrganizations] = useState<MyOrganization[] | null>(null);

  useEffect(() => {
    const load = async () => {
      const user = await getCurrentUser();
      setOrganizations(await getMyOrganizations(user.id));
    };

    load().catch((error) => {
      console.error(error);
      Alert.alert('Det gick inte att hämta dina organisationer');
    });
  }, []);

  const handleSelect = (id: string) => {
    const organization = organizations?.find((item) => item.id === id);
    updateDraft({ organizationId: id, organizationName: organization?.name ?? null });
    router.back();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
    >
      {organizations === null ? (
        <ActivityIndicator />
      ) : organizations.length === 0 ? (
        <Text style={styles.empty}>Du är inte medlem i någon organisation än.</Text>
      ) : (
        <CheckList
          items={organizations}
          selectedIds={draft.organizationId ? [draft.organizationId] : []}
          onToggle={handleSelect}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ljusbakgrund,
  },
  container: {
    padding: 20,
  },
  empty: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 15,
    color: colors.dämpadText,
  },
});
