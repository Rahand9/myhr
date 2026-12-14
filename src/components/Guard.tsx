// Sends you somewhere sensible when a screen opens without the data it needs
// (for example a reload on /leave/review with no dates picked).
// It only redirects while the screen is on top: screens leaving the stack must not jump.
import { Redirect, useIsFocused, type Href } from 'expo-router';

export function GuardRedirect({ to }: { to: Href }) {
  const focused = useIsFocused();
  return focused ? <Redirect href={to} /> : null;
}
