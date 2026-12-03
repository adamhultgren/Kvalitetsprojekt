import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { colors } from '@/constants/colors';

type Props = {
  label: string;
  value?: string;
  children?: ReactNode;
  onPress: () => void;
};

export function SettingsRow({ label, value, children, onPress }: Props) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.content}>
        <View style={styles.line}>
          <Text style={styles.label}>{label}</Text>
          {value !== undefined && (
            <Text style={styles.value} numberOfLines={2}>
              {value}
            </Text>
          )}
        </View>
        {children}
      </View>
      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
        size={14}
        tintColor={colors.pilgrå}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.jättevit,
    borderRadius: 26,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
    paddingVertical: 14,
    minHeight: 52,
  },
  pressed: {
    opacity: 0.6,
  },
  content: {
    flex: 1,
    gap: 12,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 24,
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
});
