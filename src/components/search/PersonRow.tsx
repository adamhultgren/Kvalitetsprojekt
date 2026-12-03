import { Pressable, Text } from 'react-native';
import { Person } from '../../types/search';

export function PersonRow({ person }: { person: Person }) {
  return (
    <Pressable
      onPress={() => {
        /* ska navigera till personens profil */
      }}
    >
      <Text>{person.displayName}</Text>
    </Pressable>
  );
}
