import { Pressable, StyleSheet } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { colors } from '@/constants/colors';

type Props = {
  // Används inte än. Fixa funktion senare när det är relevant
  onPress?: () => void;
};

export function PostMenuButton({ onPress }: Props) {
  return (
    <Pressable
      style={styles.button}
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Fler alternativ"
    >
      <SymbolView
        name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }}
        size={24}
        tintColor={colors.supersvart}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    marginLeft: 'auto',
    alignSelf: 'flex-start',
  },
});
