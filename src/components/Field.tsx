// A labelled text box (the note for Dilshad, the Ask HR message).
// The border is Line, and turns Primary while the box has focus (as in the Figma screens,
// where the pre-filled Ask HR message still has a Line border).
import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { T } from '@/components/T';
import { colors, fonts, outline, radius } from '@/constants/theme';

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  maxLength,
  height,
  onFocus,
}: {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
  placeholder?: string;
  maxLength: number;
  height: number;
  onFocus?: () => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <T v="smallStrong">{label}</T>
      <View style={[styles.box, { boxShadow: outline(focused ? colors.primary : colors.line) }]}>
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          maxLength={maxLength}
          multiline
          scrollEnabled
          textAlignVertical="top"
          onFocus={() => {
            setFocused(true);
            onFocus?.();
          }}
          onBlur={() => setFocused(false)}
          style={[styles.input, { height }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8, width: '100%' },
  box: { backgroundColor: colors.white, borderRadius: radius.field, padding: 14 },
  input: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    padding: 0,
    margin: 0,
    // no browser outline (the border shows focus) and no textarea resize grip on the web
    ...(Platform.OS === 'web' ? ({ outlineWidth: 0, resize: 'none' } as object) : null),
  },
});
