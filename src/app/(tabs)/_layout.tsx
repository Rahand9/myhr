// The three tabs (Home, Leave, Payslips) with the Figma nav bar.
import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/TabBar';
import { colors } from '@/constants/theme';
import { tabFadeSlide, tabTransitionSpec } from '@/lib/transitions';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        animation: 'shift', // switched on; the fade-and-slide below replaces the preset
        sceneStyleInterpolator: tabFadeSlide,
        transitionSpec: tabTransitionSpec,
      }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="leave" />
      <Tabs.Screen name="payslips" />
    </Tabs>
  );
}
