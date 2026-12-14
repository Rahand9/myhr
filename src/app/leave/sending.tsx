// Placeholder (Stage B): Sending
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="Sending" contentTop={20} withNav={false}>
      <T v="title">Sending</T>
      <Button label="(auto)" onPress={() => router.replace("/leave/sent")} />
    </Screen>
  );
}
