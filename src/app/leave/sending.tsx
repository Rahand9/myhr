// 05a Sending your request… (loading state). Moves on to Request sent by itself after 1.4 s.
// The timer only runs while this screen is in front: browser Back during the wait stops it,
// so you stay on Check your request instead of jumping to Request sent.
import { router, useFocusEffect, useNavigation } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Halo, Spinner } from '@/components/Feedback';
import { GuardRedirect } from '@/components/Guard';
import { Screen } from '@/components/Screen';
import { ScreenTitle, T } from '@/components/T';
import { colors } from '@/constants/theme';
import { shotPreset } from '@/lib/shot';
import { useStore } from '@/store/myhr';

export default function Sending() {
  const { leaveSent } = useStore();
  // Remember whether a request was sent when this screen opened (Home clears it later).
  const [sent] = useState(leaveSent);
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      if (!sent || shotPreset() === 'sending') return;
      const t = setTimeout(() => {
        if (navigation.isFocused()) router.replace('/leave/sent');
      }, 1400);
      return () => clearTimeout(t);
    }, [sent, navigation]),
  );

  if (!sent) return <GuardRedirect to="/home" />;
  return (
    <Screen title="Sending your request" contentTop={253}>
      <View style={styles.stack} accessibilityRole="progressbar" accessibilityLiveRegion="polite" aria-busy>
        <Halo size={120}>
          <Spinner />
        </Halo>
        <ScreenTitle v="title" style={styles.center}>
          Sending your request…
        </ScreenTitle>
        <T v="body" color={colors.text2} style={[styles.center, styles.body]}>
          We are passing it to Dilshad. This takes a few seconds.
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { alignItems: 'center', gap: 20 },
  center: { textAlign: 'center' },
  body: { width: 300 },
});
