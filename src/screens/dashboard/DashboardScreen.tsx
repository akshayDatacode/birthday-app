import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown, FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, interpolate, Easing,
} from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { useGame, useStats } from '../../hooks/useGame';
import { useAccount } from '../../hooks/useAccount';
import { useMusic } from '../../hooks/useMusic';
import { useReward } from '../../hooks/useReward';
import { canStartMission, dayKey, daysUntilBirthday, isMissionComplete } from '../../services/gameEngine';
import { FloatingHearts, GlassCard, Photo, PressableScale, ProgressBar, Txt } from '../../components';
import { colors, gradients, radius, shadow } from '../../utils/theme';

function Avatar() {
  const g = useSharedValue(0);
  useEffect(() => { g.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true); }, []);
  const halo = useAnimatedStyle(() => ({ opacity: interpolate(g.value, [0, 1], [0.35, 0.85]), transform: [{ scale: interpolate(g.value, [0, 1], [0.94, 1.08]) }] }));
  return (
    <View style={s.avatarWrap}>
      <Animated.View style={[s.halo, halo]} />
      <View style={s.ring}><Photo src={cfg.herPhoto} emoji="👸" width={96} height={96} radius={48} /></View>
      <Txt style={s.crown}>👑</Txt>
    </View>
  );
}

function Stat({ icon, value, label, testID }: { icon: string; value: string | number; label: string; testID?: string }) {
  return (
    <View style={s.stat} testID={testID}>
      <Txt style={{ fontSize: 18 }}>{icon}</Txt>
      <Txt variant="title">{value}</Txt>
      <Txt variant="caption" center numberOfLines={1}>{label}</Txt>
    </View>
  );
}

function SmileButton({ onPress }: { onPress: () => void }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withRepeat(withSequence(withTiming(1, { duration: 1100 }), withTiming(0, { duration: 1100 })), -1); }, []);
  const glow = useAnimatedStyle(() => ({ opacity: 0.35 + p.value * 0.45, transform: [{ scale: 1 + p.value * 0.05 }] }));
  return (
    <View>
      <Animated.View style={[s.smileGlow, glow]} />
      <PressableScale onPress={onPress} testID="make-me-smile" accessibilityLabel="Make me smile" style={s.smileWrap}>
        <LinearGradient colors={['#8E1B42', '#C2185B', '#E86A92']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.smile}>
          <Txt style={{ fontSize: 30 }}>😊</Txt>
          <View style={{ flex: 1 }}>
            <Txt variant="title" color={colors.cream} style={{ fontSize: 19, letterSpacing: 1 }}>MAKE ME SMILE ❤️</Txt>
            <Txt variant="caption" color={colors.blush}>Tap for a random dose of happiness</Txt>
          </View>
          <Txt style={{ fontSize: 22, color: colors.cream }}>›</Txt>
        </LinearGradient>
      </PressableScale>
    </View>
  );
}

function DailySurprise() {
  const { state, claimDaily } = useGame();
  const reward = useReward();
  const today = new Date();
  const key = dayKey(today);
  const isBirthday = today.getMonth() + 1 === cfg.birthday.month && today.getDate() === cfg.birthday.day;
  const dayIndex = Math.floor(new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() / 86400000);
  const message = isBirthday ? cfg.birthdayDailySurprise : cfg.dailySurprises[dayIndex % cfg.dailySurprises.length];
  const claimed = state.dailyClaimed === key;
  const [open, setOpen] = useState(claimed);
  const shake = useSharedValue(0);
  useEffect(() => {
    if (open) return;
    shake.value = withRepeat(withSequence(withTiming(-6, { duration: 90 }), withTiming(6, { duration: 90 }), withTiming(0, { duration: 90 }), withTiming(0, { duration: 1800 })), -1);
  }, [open]);
  const box = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.value}deg` }] }));
  const openIt = () => {
    setOpen(true);
    const o = claimDaily();
    if (o.firstTime) reward.show({ emoji: '🎁', title: "Today's surprise", message, outcome: o });
  };
  return (
    <GlassCard style={{ gap: 10 }}>
      <View style={s.rowBetween}>
        <Txt variant="label">Daily surprise · {today.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</Txt>
        {claimed && <Txt variant="caption">✓ claimed</Txt>}
      </View>
      {open ? (
        <Animated.View entering={FadeIn}><Txt variant="italic">{message}</Txt></Animated.View>
      ) : (
        <PressableScale onPress={openIt} testID="daily-surprise" style={s.dailyClosed}>
          <Animated.Text style={[{ fontSize: 40 }, box]}>🎁</Animated.Text>
          <View style={{ flex: 1 }}>
            <Txt variant="title">A little gift is waiting</Txt>
            <Txt variant="small">Tap to open · +{cfg.dailyBonusCoins} Love Coins</Txt>
          </View>
        </PressableScale>
      )}
    </GlassCard>
  );
}

type TileProps = { emoji: string; title: string; meta: string; href: Href; colors: readonly [string, string]; wide?: boolean; testID?: string; badge?: string };
function Tile({ emoji, title, meta, href, colors: grad, wide, testID, badge }: TileProps) {
  const router = useRouter();
  return (
    <PressableScale onPress={() => router.push(href)} testID={testID} accessibilityLabel={title} style={[s.tile, wide ? s.tileWide : s.tileHalf]}>
      <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.tileIn, wide && { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
        <View style={s.tileEmoji}><Txt style={{ fontSize: wide ? 30 : 26 }}>{emoji}</Txt></View>
        <View style={wide ? { flex: 1 } : undefined}>
          <Txt variant="title" numberOfLines={1}>{title}</Txt>
          <Txt variant="caption" numberOfLines={2}>{meta}</Txt>
        </View>
        {badge ? <View style={s.tileBadge}><Txt variant="caption" color={colors.cream}>{badge}</Txt></View> : null}
      </LinearGradient>
    </PressableScale>
  );
}

function Section({ title, children, delay }: { title: string; children: React.ReactNode; delay: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(500)} style={{ gap: 10 }}>
      <Txt variant="label" style={{ marginLeft: 4 }}>{title}</Txt>
      <View style={s.grid}>{children}</View>
    </Animated.View>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state } = useGame();
  const stats = useStats();
  const music = useMusic();
  const account = useAccount();
  useEffect(() => { music.start(); }, []);

  const days = daysUntilBirthday(new Date(), cfg.birthday.month, cfg.birthday.day);
  const birthdayLine = days === 0 ? cfg.dashboard.birthdayToday : days > 300 ? cfg.dashboard.afterBirthday : cfg.dashboard.countdown(days);
  const next = useMemo(() => cfg.missions.find(m => !isMissionComplete(state, m.id) && canStartMission(state, m.id)), [state]);
  const bucketDone = (state.bucket ?? []).filter(b => b.done).length;
  const challengeDone = !!state.challengeLog[dayKey(new Date())];
  const reasons = state.bags.reasons?.history.length ?? 0;

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={gradients.background} style={StyleSheet.absoluteFill} />
      <FloatingHearts count={14} />
      <ScrollView contentContainerStyle={[s.content, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 40 }]} showsVerticalScrollIndicator={false}>
        <View style={s.topBar}>
          <PressableScale onPress={music.toggle} testID="music-toggle" accessibilityLabel={music.enabled ? 'Mute music' : 'Play music'} style={s.iconBtn}>
            <Txt style={{ fontSize: 18 }}>{music.enabled ? '🎵' : '🔇'}</Txt>
          </PressableScale>
          <PressableScale onPress={() => router.push('/achievements')} style={s.levelChip} accessibilityLabel="Your level">
            <Txt variant="caption" color={colors.burgundy}>Lv {stats.level.level} · {stats.level.title}</Txt>
          </PressableScale>
          {account.configured ? (
            <PressableScale onPress={() => router.push(account.phoneNumber && !account.expired ? '/cloud-account' : '/login')} testID="account" accessibilityLabel={account.phoneNumber ? 'Your account' : 'Log in'} style={s.iconBtn}>
              <Txt style={{ fontSize: 18 }}>{account.expired ? '⚠️' : '👤'}</Txt>
            </PressableScale>
          ) : null}
        </View>

        <Animated.View entering={FadeInDown.duration(600)} style={{ alignItems: 'center', gap: 8 }}>
          <Avatar />
          <Txt variant="hero" center style={{ marginTop: 6 }} testID="dashboard-title">{cfg.dashboard.title}</Txt>
          <Txt center color={colors.textSoft} style={{ paddingHorizontal: 6 }}>{cfg.dashboard.subtitle}</Txt>
          <View style={s.bdayChip}><Txt variant="caption" color={colors.burgundy}>🎂 {birthdayLine}</Txt></View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).duration(500)}>
          <PressableScale onPress={() => router.push('/achievements')} scaleTo={0.98} testID="progress-card">
            <GlassCard strong style={{ gap: 12 }}>
              <View style={s.rowBetween}>
                <Txt variant="label">Birthday adventure</Txt>
                <Txt variant="caption">{stats.level.next ? `${stats.level.next.xp - stats.xp} XP to next level` : 'Max level 🏆'}</Txt>
              </View>
              <ProgressBar value={stats.missionsDone / 23} height={12} />
              <View style={s.stats}>
                <Stat icon="⭐" value={stats.xp} label="XP" testID="stat-xp" />
                <Stat icon="🪙" value={stats.coins} label="Love Coins" testID="stat-coins" />
                <Stat icon="🎯" value={`${stats.missionsDone}/23`} label="Missions" testID="stat-missions" />
                <Stat icon="🎁" value={stats.rewards} label="Rewards" testID="stat-rewards" />
              </View>
            </GlassCard>
          </PressableScale>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(500)}>
          <SmileButton onPress={() => router.push('/happiness')} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(260).duration(500)}>
          {next ? (
            <PressableScale onPress={() => router.push(`/missions/${next.id}`)} testID="continue-mission">
              <LinearGradient colors={gradients.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.next}>
                <View style={s.nextNum}><Txt variant="h2" color={colors.burgundy}>{next.id}</Txt></View>
                <View style={{ flex: 1 }}>
                  <Txt variant="label" color={colors.blush}>{stats.missionsDone ? 'Continue the adventure' : 'Start Mission 23'}</Txt>
                  <Txt variant="title" color={colors.cream} numberOfLines={1}>{next.emoji} {next.title}</Txt>
                  <Txt variant="caption" color={colors.roseGoldLight}>+{next.xp} XP · +{next.coins} 🪙</Txt>
                </View>
                <Txt style={{ fontSize: 26, color: colors.cream }}>▶</Txt>
              </LinearGradient>
            </PressableScale>
          ) : (
            <PressableScale onPress={() => router.push('/journey?step=5')} testID="continue-final">
              <LinearGradient colors={gradients.gold} style={s.next}>
                <Txt style={{ fontSize: 34 }}>💝</Txt>
                <View style={{ flex: 1 }}>
                  <Txt variant="title">Mission 23 complete!</Txt>
                  <Txt variant="caption">Your final birthday letter is waiting</Txt>
                </View>
              </LinearGradient>
            </PressableScale>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(320).duration(500)}>
          <DailySurprise />
        </Animated.View>

        <Section title="Play" delay={380}>
          <Tile wide emoji="💌" title="Mini Challenges" meta={challengeDone ? 'Aaj ka challenge complete ✅' : 'Aaj ka challenge card aapka wait kar raha hai'} href="/mini-challenges" colors={['#FFF4D6', '#F7C6D4']} badge={challengeDone ? undefined : 'Today'} testID="tile-mini-challenges" />
          <Tile wide emoji="🎯" title="Mission 23" meta={`23 surprises, one love story · ${stats.missionsDone}/23 done`} href="/missions" colors={['#FFE4EC', '#F7C6D4']} testID="tile-missions" />
          <Tile wide emoji="🕹️" title="Love Arcade" meta="8 playable mini-games" href="/arcade" colors={['#EDE3FA', '#D1C4E9']} testID="tile-arcade" />
        </Section>
        <Section title="Explore" delay={440}>
          <Tile emoji="🏛️" title="Love Museum" meta={`${state.museumVisited.length}/5 rooms visited`} href="/museum" colors={['#FFF1E6', '#F8D7C4']} testID="tile-museum" />
          <Tile emoji="🫙" title="Love Jar" meta={`${reasons}/100 reasons`} href="/reasons" colors={['#FFE4EC', '#F8BBD0']} testID="tile-reasons" />
          <Tile emoji="🎙️" title="Voice Box" meta="My voice, for you" href="/voice-box" colors={['#EDE3FA', '#E4D6F7']} testID="tile-voice" />
          <Tile emoji="🔮" title="Fortune Teller" meta="Ask the crystal ball" href="/fortune" colors={['#E8DAF8', '#C9B5EC']} testID="tile-fortune" />
        </Section>
        <Section title="Keepsakes" delay={500}>
          <Tile emoji="📝" title="Bucket List" meta={`${bucketDone}/${state.bucket?.length ?? 25} done`} href="/bucket-list" colors={['#FFF1E6', '#FCE0CF']} testID="tile-bucket" />
          <Tile emoji="🛍️" title="Gift Shop" meta={`${stats.coins} coins to spend`} href="/gift-shop" colors={['#FFF4D6', '#F6D9A8']} testID="tile-shop" />
          <Tile emoji="💎" title="My Treasures" meta={`${stats.rewards} unlocked`} href="/treasures" colors={['#FFE4EC', '#F7C6D4']} testID="tile-treasures" />
          <Tile emoji="🏅" title="Achievements" meta={`${stats.badges}/8 badges`} href="/achievements" colors={['#FFF4D6', '#F3D9B1']} testID="tile-achievements" />
        </Section>
        {account.configured ? (
          <Section title="Together" delay={530}>
            <Tile emoji="💑" title="Our Couple" meta="Pair with your partner" href="/couple" colors={['#FFE4EC', '#F8BBD0']} testID="tile-couple" />
            <Tile emoji="☁️" title="Your Account" meta={account.phoneNumber ?? 'Backup & login'} href="/cloud-account" colors={['#EDE3FA', '#D1C4E9']} testID="tile-account" />
          </Section>
        ) : null}
        <Section title="Birthday" delay={560}>
          <Tile wide emoji="🎂" title="The Birthday Journey" meta="Cake, love letters, challenges & the final letter" href="/journey" colors={['#FFE4EC', '#F8BBD0']} testID="tile-journey" />
        </Section>

        <Txt variant="script" center style={{ marginTop: 10, fontSize: 26 }}>made with love, by {cfg.myName}</Txt>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 16 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.65)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.glassBorder },
  levelChip: { backgroundColor: 'rgba(255,255,255,0.65)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.glassBorder },
  avatarWrap: { width: 124, height: 124, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 124, height: 124, borderRadius: 62, backgroundColor: colors.pink },
  ring: { padding: 4, borderRadius: 56, backgroundColor: colors.cream, borderWidth: 2, borderColor: colors.roseGold },
  crown: { position: 'absolute', top: -2, right: 14, fontSize: 26, transform: [{ rotate: '18deg' }] },
  bdayChip: { backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: colors.roseGoldLight },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { flex: 1, alignItems: 'center', gap: 1 },
  smileGlow: { position: 'absolute', top: 6, left: 10, right: 10, bottom: -6, borderRadius: radius.xl, backgroundColor: colors.hotPink },
  smileWrap: { borderRadius: radius.xl, ...shadow },
  smile: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: radius.xl, paddingVertical: 20, paddingHorizontal: 20 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: radius.lg, padding: 16 },
  nextNum: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  dailyClosed: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { borderRadius: radius.lg, ...shadow, shadowOpacity: 0.1 },
  tileHalf: { width: '48.5%' },
  tileWide: { width: '100%' },
  tileIn: { borderRadius: radius.lg, padding: 14, gap: 8, minHeight: 92, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.85)' },
  tileEmoji: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' },
  tileBadge: { position: 'absolute', top: 10, right: 10, backgroundColor: colors.burgundy, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
});
