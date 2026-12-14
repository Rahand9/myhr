// "Step 1 of 3" header: three progress bars, the overline, the title and an optional line under it.
import { StyleSheet, View } from 'react-native';

import { T } from '@/components/T';
import { colors } from '@/constants/theme';

export function StepHead({ step, title, sub }: { step: 1 | 2 | 3; title: string; sub?: string }) {
  return (
    <View style={styles.head}>
      <View style={styles.progress} aria-hidden importantForAccessibility="no-hide-descendants">
        {[1, 2, 3].map((i) => (
          <View key={i} style={[styles.bar, i <= step && styles.on]} />
        ))}
      </View>
      <T v="overline" color={colors.primary} accessibilityLabel={`Step ${step} of 3`}>
        Step {step} of 3
      </T>
      <T v="title" accessibilityRole="header">
        {title}
      </T>
      {sub ? (
        <T v="body" color={colors.text2}>
          {sub}
        </T>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { gap: 8 },
  progress: { flexDirection: 'row', gap: 6 },
  bar: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line },
  on: { backgroundColor: colors.primary },
});
