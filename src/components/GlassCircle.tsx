import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';

type Props = {
  size: number;
  style?: StyleProp<ViewStyle>;
  isInteractive?: boolean;
  children: ReactNode;
};

const hasLiquidGlass = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

export function GlassCircle({ size, style, isInteractive, children }: Props) {
  const circle = [styles.circle, { width: size, height: size, borderRadius: size / 2 }, style];

  if (!hasLiquidGlass) {
    return <View style={[circle, styles.fallback]}>{children}</View>;
  }

  return (
    <GlassView style={circle} tintColor="rgba(0, 0, 0, 0.2)" isInteractive={isInteractive}>
      {children}
    </GlassView>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: {
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
});
