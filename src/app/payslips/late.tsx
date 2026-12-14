// Placeholder (Stage B): Deduction
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="Deduction" contentTop={20} withNav={false}>
      <T v="title">Deduction</T>
      <Button label="Send to HR" onPress={() => router.replace("/payslips/sent")} />
    </Screen>
  );
}
