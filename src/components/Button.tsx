// Brand/Button: Primary, Secondary and Text, each Default, Pressed and Disabled.
// Pressed = Primary Dark and slightly smaller. Disabled = Line fill with a Text secondary label.
// `ref` reaches the pressable, so focus can be moved back to a button (after the Ask HR sheet closes).
import type { ComponentRef, Ref } from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { colors, outline, type } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'text';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
  accessibilityHint,
  ref,
}: {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
  ref?: Ref<ComponentRef<typeof Pressable>>;
}) {
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && !disabled && [styles.pressed, pressedBg[variant]],
        disabled && (variant === 'text' ? styles.disabledText : styles.disabled),
        style,
      ]}>
      {({ pressed }) => (
        <Text
          style={[
            type.button,
            { color: disabled ? colors.text2 : pressed ? pressedColor[variant] : textColor[variant] },
          ]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const textColor: Record<Variant, string> = { primary: colors.white, secondary: colors.primary, text: colors.primary };
const pressedColor: Record<Variant, string> = { primary: colors.white, secondary: colors.primaryDark, text: colors.primaryDark };
const pressedBg = StyleSheet.create({
  primary: { backgroundColor: colors.primaryDark },
  secondary: { backgroundColor: colors.primarySoft },
  text: { backgroundColor: colors.primarySoft },
});

const styles = StyleSheet.create({
  base: { height: 52, width: '100%', borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.white, boxShadow: outline(colors.primary, 1.5) },
  text: { backgroundColor: 'transparent' },
  pressed: { transform: [{ scale: 0.977 }] },
  disabled: { backgroundColor: colors.line, boxShadow: 'none', transform: [] },
  disabledText: { backgroundColor: 'transparent', transform: [] },
});
