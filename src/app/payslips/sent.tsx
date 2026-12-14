// Placeholder (Stage B): Sent to HR
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="Sent to HR" contentTop={20} withNav={false}>
      <T v="title">Sent to HR</T>
      <Button label="Done" onPress={() => router.dismissTo("/home")} />
    </Screen>
  );
}
