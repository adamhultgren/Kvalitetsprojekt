import { Pressable, Text } from 'react-native';
import { Organization } from '../../types/search';

export function OrganizationRow({ org }: { org: Organization }) {
  return (
    <Pressable
      onPress={() => {
        /* ska navigera till föreningens profil */
      }}
    >
      <Text>{org.name}</Text>
    </Pressable>
  );
}
