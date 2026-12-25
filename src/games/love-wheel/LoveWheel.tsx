import React, { useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import * as Linking from 'expo-linking';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, GlassCard, Txt } from '../../components';
import { GameProps } from '../shared';
import { Wheel } from './Wheel';

/** Game 6 – Love Wheel: spin for a random fun challenge. Replay as often as you like. */
export function LoveWheel({ onFinish }: GameProps) {
  const items = cfg.arcade.loveWheel;
  const [res, setRes] = useState<number | null>(null);
  const [spins, setSpins] = useState(0);
  const { width } = useWindowDimensions();
  const doChallenge = async () => {
    if (res === null) return;
    const { phoneNumber, message } = cfg.arcade.loveWheelWhatsApp;
    const number = phoneNumber.replace(/\D/g, '');
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message(items[res]))}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('WhatsApp unavailable', 'Please install WhatsApp or try opening the link in your browser.');
    }
  };
  return (
    <View style={{ gap: 16 }}>
      <Txt center color="rgba(90,15,40,0.68)">Spin karo, aur jo challenge aaye — wo karna padega. No escape 😌</Txt>
      <Wheel segments={items} size={Math.min(width - 60, 320)} spinLabel={spins ? 'Spin again' : 'Spin the wheel'}
        onResult={i => { setRes(i); setSpins(n => n + 1); onFinish({ won: true, score: spins + 1, max: 1 }); }} />
      {res !== null && (
        <Animated.View key={spins} entering={ZoomIn.springify().damping(14)}>
          <GlassCard strong style={{ alignItems: 'center', gap: 6 }}>
            <Txt variant="label">Your challenge</Txt>
            <Txt variant="h2" center testID="wheel-result">{items[res]}</Txt>
            <Txt center color="rgba(90,15,40,0.68)">Share your challenge on WhatsApp and let me know when you’ve done it 💕</Txt>
            <Button label="Do challenge on WhatsApp" icon="📲" onPress={doChallenge} style={{ alignSelf: 'stretch', marginTop: 8 }} testID="do-challenge-whatsapp" />
          </GlassCard>
        </Animated.View>
      )}
    </View>
  );
}
