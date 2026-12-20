import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { Gift } from '../../config/types';
import { Button, Confetti, GlassCard, PressableScale, Screen, Txt } from '../../components';
import { useGame } from '../../hooks/useGame';
import { isMissionComplete } from '../../services/gameEngine';
import { colors, gradients, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';
import { GiftContent } from './GiftContent';

/** Spend Love Coins on virtual gifts. Coins are validated and every gift can only be bought once. */
export default function GiftShopScreen() {
  const { state, buy } = useGame();
  const [confirm, setConfirm] = useState<Gift | null>(null);
  const [view, setView] = useState<Gift | null>(null);
  const [fresh, setFresh] = useState(false);
  const [err, setErr] = useState('');
  const keyFound = isMissionComplete(state, 22);

  const purchase = (g: Gift) => {
    const r = buy(g.id);
    if (!r.ok) {
      haptic.error();
      setErr(r.error === 'owned' ? 'You already own this one 💞' : r.error === 'locked' ? 'Find the Golden Key first (Mission 22) 🗝️' : `You need ${g.price - state.coins} more Love Coins 🪙`);
      return;
    }
    haptic.success();
    setConfirm(null); setFresh(true); setView(g);
  };

  return (
    <Screen title="Love Gift Shop" subtitle="Spend your Love Coins" showStats>
      <LinearGradient colors={gradients.gold} style={s.wallet}>
        <Txt style={{ fontSize: 34 }}>🪙</Txt>
        <View style={{ flex: 1 }}>
          <Txt variant="label" color={colors.burgundy}>Your wallet</Txt>
          <Txt variant="h1" testID="wallet">{state.coins} Love Coins</Txt>
        </View>
        <Txt variant="caption" color={colors.burgundy}>{Object.keys(state.purchases).length}/{cfg.gifts.length} owned</Txt>
      </LinearGradient>
      <Txt variant="small" center>Earn coins from missions, first arcade wins, badges and the daily surprise.</Txt>
      {cfg.gifts.map((g, i) => {
        const owned = !!state.purchases[g.id];
        const locked = g.id === 'golden-ticket' && !keyFound && !owned;
        const afford = state.coins >= g.price;
        return (
          <Animated.View key={g.id} entering={FadeInDown.delay(i * 60)}>
            <PressableScale onPress={() => { setErr(''); owned ? (setFresh(false), setView(g)) : setConfirm(g); }} testID={`gift-${g.id}`} scaleTo={0.98}>
              <View style={[s.card, g.id === 'golden-ticket' && s.golden, owned && s.owned]}>
                <View style={s.icon}><Txt style={{ fontSize: 34 }}>{locked ? '🔒' : g.emoji}</Txt></View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt variant="title">{g.name}</Txt>
                  <Txt variant="small">{g.rewardLabel}</Txt>
                  {locked ? <Txt variant="caption" color={colors.hotPink}>Needs the Golden Key (Mission 22)</Txt> : null}
                </View>
                {owned ? (
                  <View style={[s.price, { backgroundColor: colors.success }]}><Txt variant="caption" color="#fff">Open</Txt></View>
                ) : (
                  <View style={[s.price, !afford && { opacity: 0.55 }]}><Txt variant="caption" color={colors.burgundy}>🪙 {g.price}</Txt></View>
                )}
              </View>
            </PressableScale>
          </Animated.View>
        );
      })}

      <Modal transparent visible={!!confirm} animationType="fade" onRequestClose={() => setConfirm(null)}>
        <View style={s.backdrop}>
          {confirm && (
            <Animated.View entering={ZoomIn.springify().damping(15)} style={s.sheet}>
              <Txt style={{ fontSize: 56, textAlign: 'center' }}>{confirm.emoji}</Txt>
              <Txt variant="h1" center>{confirm.name}</Txt>
              <Txt center color={colors.textSoft}>{confirm.description}</Txt>
              <Txt variant="title" center>Price: 🪙 {confirm.price} · You have: 🪙 {state.coins}</Txt>
              {err ? <Txt variant="small" center color={colors.danger} testID="shop-error">{err}</Txt> : null}
              <Button label={`Buy for ${confirm.price} coins`} icon="🛍️" onPress={() => purchase(confirm)} testID="confirm-buy" variant={confirm.id === 'golden-ticket' ? 'gold' : 'primary'} />
              <Button variant="ghost" label="Maybe later" onPress={() => { setConfirm(null); setErr(''); }} testID="cancel-buy" />
            </Animated.View>
          )}
        </View>
      </Modal>

      <Modal transparent visible={!!view} animationType="fade" onRequestClose={() => setView(null)}>
        <View style={s.backdrop}>
          {fresh && <Confetti />}
          {view && (
            <Animated.View entering={ZoomIn.springify().damping(15)} style={[s.sheet, { maxHeight: '88%' }]}>
              <ScrollView contentContainerStyle={{ gap: 14 }} showsVerticalScrollIndicator={false}>
                <Txt variant="label" center>{fresh ? 'Gift unwrapped!' : 'Your gift'}</Txt>
                <Txt variant="h1" center>{view.emoji} {view.name}</Txt>
                <GiftContent id={view.id} pick={state.purchases[view.id]?.pick} />
                <Button label="Close" onPress={() => setView(null)} testID="close-gift" />
              </ScrollView>
            </Animated.View>
          )}
        </View>
      </Modal>
    </Screen>
  );
}

const s = StyleSheet.create({
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.lg, padding: 16 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: radius.lg, padding: 14, borderWidth: 1.5, borderColor: colors.glassBorder },
  golden: { borderColor: colors.gold, backgroundColor: '#FFF6DD' },
  owned: { opacity: 0.85 },
  icon: { width: 58, height: 58, borderRadius: 18, backgroundColor: colors.blush, alignItems: 'center', justifyContent: 'center' },
  price: { backgroundColor: colors.goldBright, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  backdrop: { flex: 1, backgroundColor: 'rgba(74,13,34,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  sheet: { width: '100%', maxWidth: 440, backgroundColor: colors.cream, borderRadius: radius.xl, padding: 22, gap: 12, borderWidth: 2, borderColor: colors.roseGoldLight },
});
