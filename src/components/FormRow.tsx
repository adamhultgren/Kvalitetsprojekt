import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { colors } from '@/constants/colors';

type Props = {
  icon: SymbolViewProps['name'];
  label: string;
  value: string;
  onPress: () => void;
  // Show a chevron when the row opens another screen.
  showChevron?: boolean;
  // Highlight the value while an inline picker is open, like the Calendar app.
  isActive?: boolean;
  // Content shown under the row inside the same card, e.g. a date picker.
  children?: ReactNode;
};

export function FormRow({ icon, label, value, onPress, showChevron, isActive, children }: Props) {
  return (
    <View style={styles.card}>
      <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
        <SymbolView name={icon} size={18} tintColor={colors.supersvart} />
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, isActive && styles.activeValue]} numberOfLines={1}>
          {value}
        </Text>
        {showChevron && (
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            size={14}
            tintColor={colors.pilgrå}
          />
        )}
      </Pressable>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.jättevit,
    borderRadius: 26,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 20,
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.supersvart,
  },
  value: {
    flex: 1,
    fontSize: 15,
    textAlign: 'right',
    color: colors.dämpadText,
  },
  activeValue: {
    color: colors.apples_tråkiga_standardblå,
  },
});
