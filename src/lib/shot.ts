// Dev-only screenshot mode for the report figures, like the plain-web `?shot&state=…`:
// shows the bare 390 × 844 screen and can open it in a given state.
// In a production build `__DEV__` is false, so this always returns false / null.
import { Platform } from 'react-native';

function params(): URLSearchParams | null {
  if (!__DEV__ || Platform.OS !== 'web' || typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search);
}

const initial = params();

export const isShot = () => !!initial?.has('shot');
export const shotPreset = () => (initial?.has('shot') ? initial.get('state') : null);
