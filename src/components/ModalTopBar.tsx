import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  left?: ReactNode;
  right?: ReactNode;
};

// Top bar with a button on each side, for screens in a modal without a native header.
export function ModalTopBar({ left, right }: Props) {
  const insets = useSafeAreaInsets();
  // iOS modals are sheets below the status bar, Android modals cover the whole screen.
  const paddingTop = Platform.OS === 'ios' ? 16 : insets.top + 8;

  return (
    <View style={[styles.bar, { paddingTop }]}>
      <View>{left}</View>
      <View>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
});
