import React, { useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Platform, View } from 'react-native';
import { useRouter } from 'expo-router';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { Challenge } from '../../config/types';
import { Button, Confetti, GlassCard, Screen, Txt } from '../../components';
import { ChallengeSharing } from '../../components/challenge/ChallengeSharing';
import { ChallengeSubmission, MediaPreview } from '../../components/challenge/ChallengeSubmission';
import { useGame } from '../../hooks/useGame';
import { dayKey, type ChallengeRecord, type SubmissionMedia } from '../../services/gameEngine';
import { challengeNumber, dayNumber, formatDate, selectChallenge, submissionControls } from '../../services/challenge/selection';
import { findMedia, keepMedia } from '../../services/challenge/media';
import { getSyncState, type SyncState } from '../../services/cloud/syncService';
import { colors } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

const hc = cfg.happinessChallenge;
type Step = { name: 'home' } | { name: 'detail'; date: string; challenge: Challenge } | { name: 'success'; date: string; challenge: Challenge; xp: number; mediaLost: boolean }
  | { name: 'history' } | { name: 'memory'; date: string };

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

export default function ChallengeScreen() {
  const router = useRouter();
  const { state, assignChallenge } = useGame();
  const [view, setView] = useState<Step>({ name: 'home' });
  const today = useToday();
  const challenge = selectChallenge(hc.challenges, today, state.challengeDaily);
  // a record wins over the rotation: what was completed today is what we show
  const done: ChallengeRecord | undefined = state.challengeLog[today];
  const shown = (done && hc.challenges.find(c => c.id === done.challengeId)) || challenge;

  useEffect(() => { if (challenge) assignChallenge(today, challenge.id); }, [today, challenge?.id]);

  const home = () => setView({ name: 'home' });
  // Android back leaves the sub-step first
  useEffect(() => {
    if (view.name === 'home') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { home(); return true; });
    return () => sub.remove();
  }, [view.name]);

  return (
    <Screen title="Make Me Smile" subtitle={formatDate(today)} showStats onBack={view.name === 'home' ? undefined : home}>
      {view.name === 'home' ? (
        <>
          <View style={{ gap: 4 }}>
            <Txt variant="h1" center>{hc.title}</Txt>
            <Txt variant="small" center>{hc.tagline}</Txt>
          </View>
          {shown ? (
            <>
              <GlassCard strong style={{ gap: 10, alignItems: 'center' }}>
                <Txt variant="label" center>Today’s happiness challenge {challengeNumber(hc.challenges, shown.id)}</Txt>
                <Txt style={{ fontSize: 56, lineHeight: 68 }}>{shown.emoji}</Txt>
                <Txt variant="h2" center testID="challenge-title">{shown.title}</Txt>
                <Txt center>{shown.description}</Txt>
                <Txt variant="caption" center>{shown.category} · {shown.difficulty} · {formatDate(today)}{hc.enableXp ? ` · +${shown.xpReward} XP` : ''}</Txt>
                {done ? <Txt variant="bodyBold" center color={colors.success} testID="challenge-done">✅ Aaj ka challenge complete ho gaya!</Txt> : null}
                <Button label={done ? 'See Your Memory' : 'Do Today\'s Challenge'} testID="do-challenge" style={{ alignSelf: 'stretch' }}
                  onPress={() => setView(done ? { name: 'memory', date: today } : { name: 'detail', date: today, challenge: shown })} />
              </GlassCard>
              <ChallengeSharing key={shown.id} challenge={shown} date={today} />
            </>
          ) : (
            <GlassCard><Txt center>Abhi koi challenge available nahi hai. Thodi der mein naye surprises aayenge 💗</Txt></GlassCard>
          )}
          <Button variant="soft" label="Completed challenges" icon="📖" onPress={() => setView({ name: 'history' })} testID="challenge-history" />
          {hc.enableBonusSmile ? <Button variant="ghost" label="Bonus smile" icon="🎁" onPress={() => router.push('/smile-bonus')} testID="bonus-smile" /> : null}
        </>
      ) : null}

      {view.name === 'detail' ? (
        <Detail key={view.date} date={view.date} challenge={view.challenge}
          onDone={(xp, mediaLost) => setView({ name: 'success', date: view.date, challenge: view.challenge, xp, mediaLost })} />
      ) : null}

      {view.name === 'success' ? (
        <Success {...view} onMemory={() => setView({ name: 'memory', date: view.date })} onHome={home} />
      ) : null}

      {view.name === 'history' ? <History onOpen={date => setView({ name: 'memory', date })} /> : null}
      {view.name === 'memory' ? <Memory date={view.date} /> : null}
    </Screen>
  );
}

function Detail({ date, challenge, onDone }: { date: string; challenge: Challenge; onDone: (xp: number, mediaLost: boolean) => void }) {
  const { completeChallenge } = useGame();
  const [text, setText] = useState('');
  const [media, setMedia] = useState<SubmissionMedia | null>(null);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);

  const complete = async () => {
    if (busy.current) return;
    busy.current = true; setSaving(true);
    const kept = media ? await keepMedia(media, date) : null;
    const outcome = completeChallenge({ date, challengeId: challenge.id, xp: hc.enableXp ? challenge.xpReward : 0, text, media: kept ?? undefined });
    haptic.success();
    onDone(outcome.firstTime ? (hc.enableXp ? challenge.xpReward : 0) : 0, !!media && !kept);
  };

  return (
    <>
      <GlassCard strong style={{ gap: 12 }}>
        <Txt style={{ fontSize: 48, lineHeight: 60 }} center>{challenge.emoji}</Txt>
        <Txt variant="h2" center>{challenge.title}</Txt>
        <Txt center>{challenge.description}</Txt>
        {challenge.hint ? <Txt variant="small" center>💡 {challenge.hint}</Txt> : null}
        <ChallengeSubmission controls={submissionControls(challenge, hc)} text={text} onText={setText} media={media} onMedia={setMedia} />
        <Txt variant="caption" center>Kuch bhi attach karna zaroori nahi. Jo attach karenge wo aapke phone par hi rahega; likha hua text cloud backup mein ja sakta hai.</Txt>
        <Button label="Mark as complete" icon="✅" disabled={saving} onPress={complete} testID="complete-challenge" />
      </GlassCard>
      <ChallengeSharing challenge={challenge} date={date} />
    </>
  );
}

function Success({ date, challenge, xp, mediaLost, onMemory, onHome }: Extract<Step, { name: 'success' }> & { onMemory: () => void; onHome: () => void }) {
  // a double tap on "Mark as complete" must not hit these buttons and skip the celebration
  const [ready, setReady] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setReady(true), 700); return () => clearTimeout(timer); }, []);
  return (
    <>
      <Confetti originY={0.3} />
      <GlassCard strong style={{ gap: 12, alignItems: 'center' }}>
        <Txt variant="h1" center testID="mission-completed">MISSION COMPLETED! 🎉</Txt>
        <Txt center>{challenge.successMessage ?? 'Aapne kar dikhaya! 💗'}</Txt>
        {hc.enableXp && xp > 0 ? <Txt variant="title" center color={colors.roseGold}>+{xp} Happiness XP ⭐</Txt> : null}
        <Txt variant="italic" center>{hc.replies[dayNumber(date) % hc.replies.length]}{'\n'}— {hc.nickname}</Txt>
        {mediaLost ? <Txt variant="small" center>{Platform.OS === 'web' ? 'Web par photo/audio/video save nahi hota.' : 'Attachment save nahi ho paya, baaki sab save ho gaya.'}</Txt> : null}
        <Button label="See Your Memory" disabled={!ready} onPress={onMemory} testID="see-memory" style={{ alignSelf: 'stretch' }} />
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

function History({ onOpen }: { onOpen: (date: string) => void }) {
  const { state } = useGame();
  const sync = useSyncState();
  const records = Object.values(state.challengeLog).sort((a, b) => b.date.localeCompare(a.date));
  if (!records.length) return <GlassCard><Txt center>Abhi tak koi challenge complete nahi hua. Aaj se shuru karein? 💗</Txt></GlassCard>;
  return (
    <>
      <Txt variant="caption" center>{SYNC_LABEL[sync]}</Txt>
      {records.map(r => {
        const c = hc.challenges.find(x => x.id === r.challengeId);
        const extras = [r.text ? '📝 note' : '', r.media ? (findMedia(r.media) ? `📎 ${r.media.type}` : `📎 ${r.media.type} (not on this device)`) : ''].filter(Boolean).join(' · ');
        return (
          <GlassCard key={r.date} strong style={{ gap: 6, padding: 16 }}>
            <Txt variant="title">{c?.emoji ?? '💗'} {c?.title ?? r.challengeId}</Txt>
            <Txt variant="caption">{formatDate(r.date)} · ✅ Completed{extras ? ` · ${extras}` : ''}</Txt>
            <Button small variant="ghost" label="See memory" onPress={() => onOpen(r.date)} testID={`memory-${r.date}`} />
          </GlassCard>
        );
      })}
    </>
  );
}

function Memory({ date }: { date: string }) {
  const { state } = useGame();
  const r = state.challengeLog[date];
  if (!r) return null;
  const c = hc.challenges.find(x => x.id === r.challengeId);
  const saved = r.media ? findMedia(r.media) : null;
  return (
    <GlassCard strong style={{ gap: 12 }}>
      <Txt variant="label" center>{formatDate(r.date)}</Txt>
      <Txt variant="h2" center>{c?.emoji} {c?.title ?? r.challengeId}</Txt>
      {c ? <Txt variant="small" center>{c.description}</Txt> : null}
      <Txt variant="bodyBold" center color={colors.success}>✅ Completed{r.xp ? ` · +${r.xp} XP` : ''}</Txt>
      {r.text ? <Txt variant="italic" center testID="memory-text">“{r.text}”</Txt> : null}
      {r.media ? (saved ? <MediaPreview media={saved} /> : <Txt variant="small" center>Ye {r.media.type} is device par available nahi hai.</Txt>) : null}
    </GlassCard>
  );
}
