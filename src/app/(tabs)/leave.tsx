// 02 Leave type (step 1 of 3): annual, sick or unpaid leave.
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Art, Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { StepHead } from '@/components/StepHead';
import { T } from '@/components/T';
import { TopBar } from '@/components/TopBar';
import { colors, radius, shadow } from '@/constants/theme';
import { LEAVE, LEAVE_ORDER } from '@/data/myhr';
import { useStore } from '@/store/myhr';

export default function LeaveType() {
  const { pickLeave } = useStore();
  return (
    <Screen title="Request leave" header={<TopBar title="Request leave" back="/home" />} withNav contentStyle={styles.stack}>
      <StepHead step={1} title="What kind of leave?" sub="Days left are counted for you." />
      {LEAVE_ORDER.map((key) => {
        const l = LEAVE[key];
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={`${l.title}, ${l.detail}`}
            onPress={() => {
              pickLeave(key);
              router.push('/leave/dates');
            }}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
            <Art xml={l.bubble} size={48} />
            <View style={styles.text}>
              <T v="heading">{l.title}</T>
              <T v="small" color={colors.muted}>
                {l.detail}
              </T>
            </View>
            <Icon name="chevron-right" size={20} color={colors.muted} />
          </Pressable>
        );
      })}
      <View style={styles.approver}>
        <Icon name="user-round" size={18} color={colors.primary} />
        <T v="small" color={colors.text2} style={styles.flex}>
          Dilshad, your manager, approves every request.
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  option: {
    height: 80,
    borderRadius: radius.option,
    backgroundColor: colors.white,
    boxShadow: shadow.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 16,
    paddingRight: 14,
  },
  pressed: { transform: [{ scale: 0.98 }], backgroundColor: colors.surface },
  text: { flex: 1, gap: 2 },
  approver: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  flex: { flex: 1 },
});
