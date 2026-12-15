import { Text, View } from 'react-native';
import { Link } from 'expo-router';

export default function DiscoverScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Utforska</Text>
      <Link href="/register">Gå till registrerasidan</Link>
    </View>
  );
}
