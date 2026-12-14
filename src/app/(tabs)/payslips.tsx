// Placeholder (Stage B): My payslips
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="My payslips" contentTop={20} withNav={true}>
      <T v="title">My payslips</T>
      <Button label="October 2026" onPress={() => router.push("/payslips/october")} />
    </Screen>
  );
}
