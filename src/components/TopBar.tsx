// Top bar: round white Back button (44 × 44, drawn and tapped) and a centred title.
import type { Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useFrame } from '@/components/DeviceFrame';
import { Icon } from '@/components/Icon';
import { ScreenTitle } from '@/components/T';
import { colors, FRAME, shadow } from '@/constants/theme';
import { goBackTo } from '@/lib/nav';

export function TopBar({ title, back, onBack }: { title: string; back?: Href; onBack?: () => void }) {
  const f = useFrame();
  return (
    <View style={[styles.bar, { top: f.top }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack ?? (() => back && goBackTo(back))}
        style={({ pressed }) => [styles.back, pressed && styles.backPressed]}>
        <Icon name="chevron-left" size={20} color={colors.ink} />
      </Pressable>
      <ScreenTitle v="heading" style={styles.title} numberOfLines={1}>
        {title}
      </ScreenTitle>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, height: FRAME.topBar, zIndex: 5 },
  back: {
    position: 'absolute',
    left: 16,
    top: 6, // centred on the title line
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    boxShadow: shadow.card,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  backPressed: { transform: [{ scale: 0.94 }], backgroundColor: colors.surface },
  title: { position: 'absolute', left: 70, right: 70, top: 16, textAlign: 'center' },
});
