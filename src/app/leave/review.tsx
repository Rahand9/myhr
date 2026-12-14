// Placeholder (Stage B): Check your request
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="Check your request" contentTop={20} withNav={false}>
      <T v="title">Check your request</T>
      <Button label="Send request" onPress={() => router.push("/leave/sending")} />
    </Screen>
  );
}
