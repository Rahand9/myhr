// Brand/Nav bar: the floating white bar with Home, Leave and Payslips.
// The open tab gets a Primary Soft pill; tapping another tab moves there.
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useFrame } from '@/components/DeviceFrame';
import { Icon, type IconName } from '@/components/Icon';
import { colors, FRAME, shadow, type } from '@/constants/theme';

const TABS: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'Home', icon: 'house' },
  leave: { label: 'Leave', icon: 'calendar-days' },
  payslips: { label: 'Payslips', icon: 'file-text' },
};

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const f = useFrame();
  return (
    <View style={[styles.bar, { bottom: f.navBottom }]} accessibilityRole="tablist" aria-label="Main">
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const active = state.index === index;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!active && !event.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={tab.label}
            onPress={onPress}
            style={({ pressed }) => [styles.tab, active ? styles.active : pressed && styles.pressed]}>
            <Icon name={tab.icon} size={22} color={active ? colors.primary : colors.muted} />
            <Text style={[type.caption, { color: active ? colors.primary : colors.muted }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: FRAME.navHeight,
    zIndex: 6,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 34,
    boxShadow: shadow.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  tab: {
    width: 110,
    flexShrink: 1,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  active: { backgroundColor: colors.primarySoft },
  pressed: { backgroundColor: colors.surface },
});
