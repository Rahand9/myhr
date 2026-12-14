// Placeholder (Stage B): Request sent
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="Request sent" contentTop={20} withNav={false}>
      <T v="title">Request sent</T>
      <Button label="Done" onPress={() => router.dismissTo("/home")} />
    </Screen>
  );
}
