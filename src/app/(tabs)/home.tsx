// Placeholder (Stage B): Home
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="Home" contentTop={20} withNav={true}>
      <T v="title">Home</T>
      <Button label="Request leave" onPress={() => router.navigate("/leave")} /><Button label="My payslips" onPress={() => router.navigate("/payslips")} /><Button label="October payslip" onPress={() => router.push("/payslips/october")} />
    </Screen>
  );
}
