// Moving between screens. Back buttons go to a fixed parent screen, except on the October payslip,
// which can be opened from Home or from My payslips. Every ending's Done goes to Home.
import { router, type Href } from 'expo-router';

// Go back down the stack to `href` (or open it if it is not in the stack, e.g. after a reload).
export function goBackTo(href: Href) {
  router.dismissTo(href);
}

// Go back to the screen the user came from (or open `href` if there is none, e.g. after a reload).
export function goBackOr(href: Href) {
  if (router.canGoBack()) router.back();
  else goBackTo(href);
}

export function goHome() {
  router.dismissTo('/home');
}
