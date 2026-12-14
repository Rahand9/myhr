// Placeholder (Stage B): Leave type
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="Leave type" contentTop={20} withNav={true}>
      <T v="title">Leave type</T>
      <Button label="Annual leave" onPress={() => router.push("/leave/dates")} />
    </Screen>
  );
}
