// Moving between screens. Like the plain-web version, every Back button goes to a fixed
// parent screen (not just "the previous screen"), and every ending's Done goes to Home.
import { router, type Href } from 'expo-router';

// Go back down the stack to `href` (or open it if it is not in the stack, e.g. after a reload).
export function goBackTo(href: Href) {
  router.dismissTo(href);
}

export function goHome() {
  router.dismissTo('/home');
}
