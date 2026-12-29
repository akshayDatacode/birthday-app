import React, { useCallback, useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Checkbox, Field, GlassCard, Screen, Txt } from '../../components';
import { useAccount } from '../../hooks/useAccount';
import { useGame } from '../../hooks/useGame';
import { apiClient, errorMessage, type CloudEnvelope, type Profile } from '../../services/cloud/apiClient';
import { hasProgress, nameError, parseRecoveryCode } from '../../services/cloud/accountRules';
import { getCloudIdentity, isPhoneIdentity } from '../../services/cloud/identityStore';
import { UnsyncedError } from '../../services/cloud/session';
import { getSyncState, type SyncState } from '../../services/cloud/syncService';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

type Cloud = { online: boolean; profile: Profile | null; progress: CloudEnvelope | null; sync: SyncState };
const SYNC_TEXT: Record<SyncState, string> = {
  local: 'Saved on this phone only', pending: 'Some changes are waiting to sync', synced: 'Everything is backed up',
};

/** Account, cloud status, display name, and the recovery code for profiles without a phone login. */
export default function CloudAccountScreen() {
  const router = useRouter();
  const { configured, ready, userId, phoneNumber, expired, signOut } = useAccount();
  const [cloud, setCloud] = useState<Cloud | null>(null);
  const [warn, setWarn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  const load = useCallback(async () => {
    const [health, profile, progress, sync] = await Promise.all([
      apiClient.health().then(h => h.status === 'ok', () => false),
      apiClient.me().catch(() => null),
      apiClient.getProgress().catch(() => null),
      getSyncState(),
    ]);
    return { online: health, profile, progress, sync };
  }, []);
  useEffect(() => {
    if (!configured || !userId) return;
    let alive = true;
    const refresh = () => { load().then(next => { if (alive) setCloud(next); }); };
    refresh();
    const timer = setInterval(refresh, 15_000);
    return () => { alive = false; clearInterval(timer); };
  }, [configured, userId, expired, load]);

  const logOut = async (force: boolean) => {
    setBusy(true); setFailure('');
    try { await signOut(force); setWarn(false); router.replace('/'); }
    catch (error) { if (error instanceof UnsyncedError) setWarn(true); else setFailure(errorMessage(error)); }
    setBusy(false);
  };

  if (!configured) return <Screen title="Your account"><GlassCard><Txt center>Cloud backup is not set up in this build. Your progress is saved on this phone.</Txt></GlassCard></Screen>;
  if (!ready) return <Screen title="Your account"><GlassCard><Txt center>Loading…</Txt></GlassCard></Screen>;
  const summary = cloud?.progress?.summary;
  return (
    <Screen title="Your account" subtitle={phoneNumber ?? 'Using this phone without a login'}>
      <GlassCard strong style={s.card}>
        {expired ? (
          <>
            <Txt variant="title">Please log in again</Txt>
            <Txt variant="small">Your session has expired. New progress is safe on this phone and syncs once you log in.</Txt>
            <Button label="Log in again" onPress={() => router.push('/login')} />
          </>
        ) : (
          <>
            <Txt variant="title" testID="cloud-status">{!cloud ? 'Checking the cloud…' : cloud.online ? '☁️ Cloud connected' : '📴 Cloud not reachable'}</Txt>
            {cloud ? <Txt variant="small">{SYNC_TEXT[cloud.sync]}</Txt> : null}
            {summary ? (
              <View style={s.stats} testID="cloud-summary">
                <Stat value={summary.totalXp} label="XP" />
                <Stat value={`${summary.completedMissions}/23`} label="Missions" />
                <Stat value={summary.unlockedRewards} label="Rewards" />
              </View>
            ) : null}
            {cloud?.progress?.updatedAt ? <Txt variant="caption">Last cloud save: {new Date(cloud.progress.updatedAt).toLocaleString()}</Txt> : null}
            <Button variant="soft" small icon="📖" label="Cloud history" onPress={() => router.push('/cloud-history')} />
          </>
        )}
      </GlassCard>

      {cloud?.profile && !expired ? <NameCard key={cloud.profile.id} profile={cloud.profile} /> : null}

      {phoneNumber ? (
        <GlassCard style={s.card}>
          <Txt variant="title">Log out</Txt>
          <Txt variant="small">{warn
            ? 'Some progress has not reached the cloud yet. If you log out now, it will be lost.'
            : 'Your progress stays in your account. This phone goes back to the progress it had before you logged in.'}</Txt>
          {warn ? (
            <>
              <Button label="Try syncing again" disabled={busy} onPress={() => logOut(false)} />
              <Button variant="ghost" label="Log out and lose it" disabled={busy} onPress={() => logOut(true)} testID="force-logout" />
            </>
          ) : <Button variant="ghost" label={busy ? 'Saving your progress…' : 'Log out'} disabled={busy} onPress={() => logOut(false)} testID="logout" />}
          {failure ? <Txt variant="bodyBold" color={colors.danger}>{failure}</Txt> : null}
        </GlassCard>
      ) : (
        <>
          <GlassCard strong style={s.card}>
            <Txt variant="title">Log in with your phone number</Txt>
            <Txt variant="small">Use your progress on any device and pair with your partner.</Txt>
            <Button label="Log in or sign up" icon="💞" onPress={() => router.push('/login')} testID="go-login" />
          </GlassCard>
          <RecoveryCards key={userId} />
        </>
      )}
    </Screen>
  );
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return <View style={{ flex: 1, alignItems: 'center' }}><Txt variant="h2">{value}</Txt><Txt variant="caption">{label}</Txt></View>;
}

function NameCard({ profile }: { profile: Profile }) {
  const [saved, setSaved] = useState(profile.display_name ?? '');
  const [name, setName] = useState(saved);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const invalid = nameError(name);
    if (invalid) { setStatus({ ok: false, text: invalid }); return; }
    setBusy(true); setStatus(null);
    try {
      const next = await apiClient.updateDisplayName(name.trim());
      setSaved(next.display_name ?? ''); setName(next.display_name ?? '');
      setStatus({ ok: true, text: 'Name saved 💗' });
    } catch (error) { setStatus({ ok: false, text: errorMessage(error) }); }
    setBusy(false);
  };
  return (
    <GlassCard strong style={s.card}>
      <Field label="Your name" value={name} onChangeText={text => { setName(text); setStatus(null); }} maxLength={120} placeholder="What your partner will see" error={status && !status.ok ? status.text : null} testID="display-name" />
      <Button small label={busy ? 'Saving…' : 'Save name'} disabled={busy || name.trim() === saved} onPress={save} testID="save-name" />
      {status?.ok ? <Txt variant="caption" center color={colors.success}>{status.text}</Txt> : null}
      <Txt variant="caption" center>Member since {new Date(profile.created_at).toLocaleDateString()}</Txt>
    </GlassCard>
  );
}

/** The original way to move an anonymous profile to another device. */
function RecoveryCards() {
  const { state } = useGame();
  const { recover } = useAccount();
  const [code, setCode] = useState('');
  const [text, setText] = useState('');
  const [merge, setMerge] = useState(true);
  const [warn, setWarn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  const show = () => {
    getCloudIdentity()
      .then(identity => { if (!isPhoneIdentity(identity)) setCode(JSON.stringify({ userId: identity.userId, recoverySecret: identity.recoverySecret })); })
      .catch(() => setFailure('Secure storage is unavailable on this device.'));
  };
  const run = async (force: boolean) => {
    const parsed = parseRecoveryCode(text);
    if (!parsed) { setFailure('That is not a complete recovery code.'); return; }
    setBusy(true); setFailure('');
    // on success this card is remounted for the recovered profile
    try { await recover(parsed, { includeLocal: merge && hasProgress(state), force }); haptic.success(); setText(''); setWarn(false); }
    catch (error) {
      if (error instanceof UnsyncedError) setWarn(true);
      else setFailure(errorMessage(error));
    }
    setBusy(false);
  };
  return (
    <>
      <GlassCard style={s.card}>
        <Txt variant="title">Recovery code</Txt>
        <Txt variant="small">For moving this profile without a login. Anyone who has the code can open it, so keep it private.</Txt>
        {code ? <Txt selectable style={s.code} testID="recovery-code">{code}</Txt> : <Button variant="ghost" small label="Show my code" icon="🔐" onPress={show} testID="show-code" />}
        {Platform.OS === 'web' ? <Txt variant="caption">In a browser, the code is only as safe as your browser profile.</Txt> : null}
      </GlassCard>
      <GlassCard style={s.card}>
        <Field label="Recover a profile from another device" value={text} onChangeText={value => { setText(value); setWarn(false); setFailure(''); }} multiline autoCapitalize="none" placeholder="Paste the recovery code" error={failure} testID="recovery-input" />
        {hasProgress(state) ? <Checkbox checked={merge} onChange={value => { setMerge(value); setWarn(false); }} label="Keep this phone's progress too" hint={merge ? 'It is merged into the recovered profile.' : "This phone's progress is replaced. Save the code above first if you may want it back."} /> : null}
        {warn ? <Txt variant="bodyBold" color={colors.danger}>This phone has progress that is not in the cloud yet. Continuing will erase it.</Txt> : null}
        <Button label={busy ? 'Recovering…' : warn ? 'Erase it and recover' : 'Recover'} disabled={busy || !text.trim()} onPress={() => run(warn)} testID="recover" />
      </GlassCard>
    </>
  );
}

const s = StyleSheet.create({
  card: { gap: 12, padding: 18 },
  stats: { flexDirection: 'row', paddingVertical: 4 },
  code: { fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }), fontSize: 12, color: colors.text, padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.7)' },
});
