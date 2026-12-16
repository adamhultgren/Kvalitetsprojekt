import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { colors } from '@/constants/colors';

type Props = {
  onPress: () => void;
  // Either a text label ("Nästa") or an icon (close button).
  label?: string;
  icon?: SymbolViewProps['name'];
  accessibilityLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const SIZE = 44;
const hasLiquidGlass = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

// Light glass pill for top bars, like the iOS 26 toolbar buttons.
export function GlassButton({ onPress, label, icon, accessibilityLabel, disabled, style }: Props) {
  const shape = [styles.button, !label && styles.iconOnly, style];
  const content = label ? (
    <Text style={[styles.label, disabled && styles.disabled]}>{label}</Text>
  ) : (
    icon && <SymbolView name={icon} size={18} weight="semibold" tintColor={colors.supersvart} />
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => pressed && !hasLiquidGlass && styles.pressed}
    >
      {hasLiquidGlass ? (
        <GlassView style={shape} isInteractive>
          {content}
        </GlassView>
      ) : (
        <View style={[shape, styles.fallback]}>{content}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: SIZE,
    minWidth: SIZE,
    borderRadius: SIZE / 2,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOnly: {
    width: SIZE,
    paddingHorizontal: 0,
  },
  fallback: {
    backgroundColor: colors.jättevit,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.bakgrundsgrå,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.supersvart,
  },
  disabled: {
    color: colors.inaktivText,
  },
});
