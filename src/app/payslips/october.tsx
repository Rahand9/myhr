// Placeholder (Stage B): October payslip
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="October payslip" contentTop={20} withNav={false}>
      <T v="title">October payslip</T>
      <Button label="Late arrival" onPress={() => router.push("/payslips/late")} /><Button label="Back" variant="text" onPress={() => router.dismissTo("/payslips")} />
    </Screen>
  );
}
