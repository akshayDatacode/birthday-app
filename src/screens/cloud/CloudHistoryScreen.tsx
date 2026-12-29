import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, GlassCard, Screen, Txt } from '../../components';
import { useAccount } from '../../hooks/useAccount';
import { apiClient, errorMessage } from '../../services/cloud/apiClient';
import { colors } from '../../utils/theme';

type Row = { key: string; emoji: string; title: string; at: string };
type History = { title: string; empty: string; rows: Row[] }[];

const letterTitle = (id: string) => (cfg.secretLetters as Record<string, { title: string }>)[id]?.title ?? id;
function rewardRow(id: string): Pick<Row, 'emoji' | 'title'> {
  const [type, ref] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)];
  if (type === 'photo') {
    const photo = (cfg.secretPhotos as Record<string, { emoji: string; caption: string }>)[ref];
    return { emoji: photo?.emoji ?? '🖼️', title: photo?.caption ?? ref };
  }
  if (type === 'note') {
    const surprise = cfg.missions.find(m => String(m.id) === ref)?.surprise;
    return { emoji: '📝', title: surprise?.type === 'note' ? surprise.title : `Note from mission ${ref}` };
  }
  const gift = cfg.gifts.find(g => g.id === ref);
  return { emoji: gift?.emoji ?? '🎁', title: gift?.name ?? ref };
}

async function fetchHistory(): Promise<History> {
  const [missions, rewards, letters, challenges] = await Promise.all([apiClient.missionProgress(), apiClient.rewards(), apiClient.revealedLetters(), apiClient.challengeHistory()]);
  return [
    { title: 'Missions', empty: 'No missions completed yet.', rows: missions.map(m => {
      const mission = cfg.missions.find(x => String(x.id) === m.id);
      return { key: m.id, emoji: mission?.emoji ?? '🎯', title: mission?.title ?? `Mission ${m.id}`, at: m.completedAt };
    }) },
    { title: 'Letters', empty: 'No letters opened yet.', rows: letters.map(l => ({ key: l.id, emoji: '💌', title: letterTitle(l.id), at: l.revealedAt })) },
    // letters are rewards too, but they already have their own list
    { title: 'Rewards', empty: 'No rewards unlocked yet.', rows: rewards.filter(r => !r.id.startsWith('letter:')).map(r => ({ key: r.id, ...rewardRow(r.id), at: r.unlockedAt })) },
    { title: 'Mini challenges', empty: 'No challenges completed yet.', rows: challenges.map(c => {
      const challenge = cfg.miniChallenges.challenges.find(x => x.id === c.challengeId);
      return { key: c.date, emoji: challenge?.emoji ?? '💗', title: challenge?.title ?? c.challengeId, at: c.completedAt };
    }) },
  ];
}

/** Everything the cloud has recorded for this account. */
export default function CloudHistoryScreen() {
  const router = useRouter();
  const { configured, ready, expired, userId } = useAccount();
  const [history, setHistory] = useState<History | null>(null);
  const [failure, setFailure] = useState('');
  const load = useCallback(() => fetchHistory().then(next => { setHistory(next); setFailure(''); }, error => setFailure(errorMessage(error))), []);
  useEffect(() => { if (configured && ready) void load(); }, [configured, ready, userId, load]);

  return (
    <Screen title="Cloud history" subtitle="Everything saved in your account">
      {!configured ? <GlassCard><Txt center>Cloud backup is not set up in this build.</Txt></GlassCard> : null}
      {failure ? (
        <GlassCard strong style={s.card}>
          <Txt center color={colors.danger}>{failure}</Txt>
          <Button small label={expired ? 'Log in again' : 'Try again'} onPress={() => (expired ? router.push('/login') : void load())} />
        </GlassCard>
      ) : null}
      {configured && !history && !failure ? <GlassCard><Txt center>Loading your memories…</Txt></GlassCard> : null}
      {history?.map(section => (
        <GlassCard key={section.title} strong style={s.card} testID={`history-${section.title}`}>
          <Txt variant="label">{section.title} · {section.rows.length}</Txt>
          {section.rows.length ? section.rows.map(row => (
            <View key={row.key} style={s.row}>
              <Txt style={{ fontSize: 20 }}>{row.emoji}</Txt>
              <Txt variant="bodyBold" style={{ flex: 1 }}>{row.title}</Txt>
              <Txt variant="caption">{new Date(row.at).toLocaleDateString()}</Txt>
            </View>
          )) : <Txt variant="small">{section.empty}</Txt>}
        </GlassCard>
      ))}
    </Screen>
  );
}
const s = StyleSheet.create({
  card: { gap: 10, padding: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
