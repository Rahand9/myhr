// Moving between screens: the new screen fades and slides in 24 px over 350 ms, ease in and out
// (Figma's Smart animate timing). Going back slides the other way.
import { Animated, Easing } from 'react-native';
import type { StackCardStyleInterpolator } from 'expo-router/js-stack';
import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';

import { motion } from '@/constants/theme';

const [x1, y1, x2, y2] = motion.easeInOut;
const spec = { animation: 'timing' as const, config: { duration: motion.screen, easing: Easing.bezier(x1, y1, x2, y2) } };
export const screenTransitionSpec = { open: spec, close: spec };
export const tabTransitionSpec = spec;

export const fadeSlide: StackCardStyleInterpolator = ({ current, next }) => {
  const enter = current.progress; // 0 → 1 when this screen comes in
  const opacity = next
    ? Animated.multiply(enter, next.progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }))
    : enter;
  const translateX = next
    ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [0, -24] })
    : enter.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
  return { cardStyle: { opacity, transform: [{ translateX }] } };
};

export const tabFadeSlide: NonNullable<BottomTabNavigationOptions['sceneStyleInterpolator']> = ({ current }) => ({
  sceneStyle: {
    opacity: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
    transform: [{ translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-24, 0, 24] }) }],
  },
});
