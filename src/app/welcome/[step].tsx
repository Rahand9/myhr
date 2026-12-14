// Placeholder (Stage B): Welcome 2 and 3
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Welcome() {
  const { step } = useLocalSearchParams<{ step: string }>();
  if (step !== '2' && step !== '3') return <Redirect href="/" />;
  return (
    <Screen title={`Welcome ${step}`} contentTop={20}>
      <T v="title">Welcome {step}</T>
      <Button label="Continue" onPress={() => (step === '2' ? router.push('/welcome/3') : router.navigate('/home'))} />
    </Screen>
  );
}
