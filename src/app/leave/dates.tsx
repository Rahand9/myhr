// Placeholder (Stage B): Choose dates
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="Choose dates" contentTop={20} withNav={false}>
      <T v="title">Choose dates</T>
      <Button label="Next" onPress={() => router.push("/leave/review")} /><Button label="Back" variant="text" onPress={() => router.dismissTo("/leave")} />
    </Screen>
  );
}
