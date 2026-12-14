// 00b / 00c Welcome 2 and 3. Any other step goes back to Welcome 1.
import { Redirect, useLocalSearchParams } from 'expo-router';

import { Welcome } from '@/components/Welcome';

export default function WelcomeStep() {
  const { step } = useLocalSearchParams<{ step: string }>();
  if (step !== '2' && step !== '3') return <Redirect href="/" />;
  return <Welcome n={step === '2' ? 2 : 3} />;
}
