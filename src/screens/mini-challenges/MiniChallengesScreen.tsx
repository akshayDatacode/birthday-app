import React, { useEffect, useState } from 'react';
import { AppState, BackHandler } from 'react-native';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { Challenge } from '../../config/types';
import { Button, Confetti, GlassCard, Screen, Txt } from '../../components';
import { ChallengeSharing } from '../../components/challenge/ChallengeSharing';
import { useGame } from '../../hooks/useGame';
import { dayKey } from '../../services/gameEngine';
import { dayNumber, formatDate, selectChallenge } from '../../services/challenge/selection';
import { getSyncState, type SyncState } from '../../services/cloud/syncService';
import { colors } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

const mc = cfg.miniChallenges;
type Step = { name: 'home' } | { name: 'history' } | { name: 'success'; date: string; challenge: Challenge; xp: number };

/** Local day key that rolls over while the screen is open or when the app comes back. */
function useToday() {
  const [today, setToday] = useState(() => dayKey(new Date()));
  useEffect(() => {
    const check = () => setToday(dayKey(new Date()));
    const timer = setInterval(check, 30_000);
    const sub = AppState.addEventListener('change', s => { if (s === 'active') check(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, []);
  return today;
}

/** One challenge card a day: share it, do it in WhatsApp, mark it complete. */
export default function MiniChallengesScreen() {
  const { state, assignChallenge, completeChallenge } = useGame();
  const [view, setView] = useState<Step>({ name: 'home' });
  const today = useToday();
  const pick = selectChallenge(mc.challenges, today, state.challengeDaily);
  // a completed record wins over the rotation: what was done today is what we show
  const done = state.challengeLog[today];
  const challenge = (done && mc.challenges.find(c => c.id === done.challengeId)) || pick;

  useEffect(() => { if (pick) assignChallenge(today, pick.id); }, [today, pick?.id]);

  const home = () => setView({ name: 'home' });
  // Android back leaves the sub-step first
  useEffect(() => {
    if (view.name === 'home') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { home(); return true; });
    return () => sub.remove();
  }, [view.name]);

  const complete = () => {
    if (!challenge) return;
    const outcome = completeChallenge({ date: today, challengeId: challenge.id, xp: mc.enableXp ? challenge.xpReward : 0 });
    if (!outcome.firstTime) return;
    haptic.success();
    setView({ name: 'success', date: today, challenge, xp: mc.enableXp ? challenge.xpReward : 0 });
  };

  return (
    <Screen title="Mini Challenges" subtitle={formatDate(today)} showStats onBack={view.name === 'home' ? undefined : home}>
      {view.name === 'home' ? (
        <>
          <Txt variant="h1" center>{mc.title}</Txt>
          <Txt variant="small" center>{mc.tagline}</Txt>
          {challenge ? (
            <>
              <ChallengeSharing key={challenge.id} challenge={challenge} date={today} />
              <GlassCard strong style={{ gap: 10, padding: 16 }}>
                {done ? (
                  <Txt variant="bodyBold" center color={colors.success} testID="challenge-done">✅ Aaj ka challenge complete! Kal naya card milega.</Txt>
                ) : (
                  <>
                    <Txt variant="label">{mc.enableWhatsAppSharing ? 'Step 3 · ' : ''}Ho gaya?</Txt>
                    <Button variant="gold" icon="✅" label={mc.enableXp ? `Challenge complete · +${challenge.xpReward} XP` : 'Challenge complete'} onPress={complete} testID="complete-challenge" />
                  </>
                )}
              </GlassCard>
            </>
          ) : (
            <GlassCard><Txt center>Abhi koi challenge available nahi hai. Thodi der mein naye surprises aayenge 💗</Txt></GlassCard>
          )}
          <Button variant="ghost" label="Completed challenges" icon="📖" onPress={() => setView({ name: 'history' })} testID="challenge-history" />
        </>
      ) : null}
      {view.name === 'success' ? <Success {...view} onHistory={() => setView({ name: 'history' })} onHome={home} /> : null}
      {view.name === 'history' ? <History /> : null}
    </Screen>
  );
}

function Success({ date, challenge, xp, onHistory, onHome }: Extract<Step, { name: 'success' }> & { onHistory: () => void; onHome: () => void }) {
  // a double tap on "Challenge complete" must not hit these buttons and skip the celebration
  const [ready, setReady] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setReady(true), 700); return () => clearTimeout(timer); }, []);
  return (
    <>
      <Confetti originY={0.3} />
      <GlassCard strong style={{ gap: 12, alignItems: 'center' }}>
        <Txt variant="h1" center testID="mission-completed">MISSION COMPLETED! 🎉</Txt>
        <Txt center>{challenge.successMessage ?? 'Aapne kar dikhaya! 💗'}</Txt>
        {xp > 0 ? <Txt variant="title" center color={colors.roseGold}>+{xp} Happiness XP ⭐</Txt> : null}
        <Txt variant="italic" center>{mc.replies[dayNumber(date) % mc.replies.length]}{'\n'}— {mc.nickname}</Txt>
        <Button label="Completed challenges" disabled={!ready} onPress={onHistory} style={{ alignSelf: 'stretch' }} />
        <Button variant="ghost" label="Back to challenge" disabled={!ready} onPress={onHome} style={{ alignSelf: 'stretch' }} />
      </GlassCard>
    </>
  );
}

const SYNC_LABEL: Record<SyncState, string> = {
  local: '📱 Saved on this phone',
  pending: '⏳ Saved on this phone · waiting to sync',
  synced: '☁️ Saved and synced',
};
function useSyncState() {
  const [sync, setSync] = useState<SyncState>('local');
  useEffect(() => {
    let alive = true;
    const check = () => { getSyncState().then(v => { if (alive) setSync(v); }); };
    check();
    const timer = setInterval(check, 3000);
    return () => { alive = false; clearInterval(timer); };
  }, []);
  return sync;
}

function History() {
  const { state } = useGame();
  const sync = useSyncState();
  const records = Object.values(state.challengeLog).sort((a, b) => b.date.localeCompare(a.date));
  if (!records.length) return <GlassCard><Txt center>Abhi tak koi challenge complete nahi hua. Aaj se shuru karein? 💗</Txt></GlassCard>;
  return (
    <>
      <Txt variant="caption" center>{records.length} complete · {SYNC_LABEL[sync]}</Txt>
      {records.map(r => {
        const c = mc.challenges.find(x => x.id === r.challengeId);
        return (
          <GlassCard key={r.date} strong style={{ gap: 4, padding: 16 }}>
            <Txt variant="title">{c?.emoji ?? '💗'} {c?.title ?? r.challengeId}</Txt>
            {c ? <Txt variant="small">{c.description}</Txt> : null}
            <Txt variant="caption">✅ {formatDate(r.date)}{r.xp ? ` · +${r.xp} XP` : ''}</Txt>
          </GlassCard>
        );
      })}
    </>
  );
}
