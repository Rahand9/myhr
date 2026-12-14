// Placeholder (Stage B): Welcome 1
import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';

export default function Placeholder() {
  return (
    <Screen title="Welcome 1" contentTop={20} withNav={false}>
      <T v="title">Welcome 1</T>
      <Button label="Continue" onPress={() => router.push("/welcome/2")} /><Button label="Skip" variant="text" onPress={() => router.navigate("/home")} />
    </Screen>
  );
}
