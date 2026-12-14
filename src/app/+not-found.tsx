// Any address the app does not know (e.g. /nope) goes to Welcome instead of Expo's "Unmatched Route" page.
import { Redirect } from 'expo-router';

export default function NotFound() {
  return <Redirect href="/" />;
}
