import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Confetti, Field, GlassCard, Screen, Txt } from '../../components';
import { useAccount } from '../../hooks/useAccount';
import { apiClient, errorMessage, type Couple, type Invitation } from '../../services/cloud/apiClient';
import { inviteCodeError, nameError } from '../../services/cloud/accountRules';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

/** Pair two accounts: one creates the couple and shares a code, the other enters it. */
export default function CoupleScreen() {
  const router = useRouter();
  const { configured, ready, phoneNumber, expired, userId } = useAccount();
  let body: React.ReactNode;
  if (!configured) body = <GlassCard><Txt center>Pairing is not set up in this build.</Txt></GlassCard>;
  else if (!ready) body = <GlassCard><Txt center>Loading…</Txt></GlassCard>;
  else if (!phoneNumber || expired) {
    body = (
      <GlassCard strong style={s.card}>
        <Txt style={s.emoji}>💞</Txt>
        <Txt variant="h2" center>Your little world, together</Txt>
        <Txt center>{expired ? 'Your session has expired. Log in again to see your couple.' : 'You both need an account to pair. Log in or sign up first.'}</Txt>
        <Button label={expired ? 'Log in again' : 'Log in or sign up'} onPress={() => router.push('/login')} testID="couple-login" />
      </GlassCard>
    );
  } else body = <Pairing key={userId} userId={userId} />;
  return <Screen title="Our couple" subtitle="Two hearts, one little world">{body}</Screen>;
}

function Pairing({ userId }: { userId: string | null }) {
  const [couple, setCouple] = useState<Couple | null | undefined>(undefined); // undefined = not loaded yet
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [justPaired, setJustPaired] = useState(false);
  const [failure, setFailure] = useState('');
  const paired = !!couple && couple.members.length >= 2;

  const load = useCallback(() => apiClient.currentCouple().then(
    result => { setCouple(result.couple); setFailure(''); },
    error => setFailure(errorMessage(error)),
  ), []);
  // While pairing is incomplete, keep looking for the partner.
  useEffect(() => {
    if (paired) return;
    void load();
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, [paired, load]);

  const invite = async (name?: string) => {
    const next = await apiClient.createInvitation(name);
    setInvitation(next);
    setCouple(current => current ?? { id: next.coupleId, name: next.name, createdAt: new Date().toISOString(), members: [{ userId: userId ?? '', displayName: null }] });
    void load();
  };
  const accept = async (code: string) => {
    const result = await apiClient.acceptInvitation(code);
    haptic.success();
    setJustPaired(true);
    setCouple(result.couple);
  };

  if (couple === undefined) {
    return (
      <GlassCard strong style={s.card}>
        <Txt center>{failure || 'Looking for your couple…'}</Txt>
        {failure ? <Button small label="Try again" onPress={load} /> : null}
      </GlassCard>
    );
  }
  if (!couple) return <><CreateCouple onCreate={invite} /><Txt variant="label" center>or</Txt><JoinCouple onAccept={accept} /></>;
  if (!paired) return (
    <>
      <Waiting couple={couple} invitation={invitation} onRotate={() => invite()} />
      <Txt variant="label" center>or</Txt>
      <JoinCouple onAccept={accept} replaces={couple.name} />
    </>
  );
  return (
    <>
      {justPaired ? <Confetti originY={0.3} /> : null}
      <GlassCard strong style={s.card} testID="couple-paired">
        <Txt style={s.emoji}>💑</Txt>
        <Txt variant="script" center>{couple.name}</Txt>
        {couple.members.map(member => (
          <View key={member.userId} style={s.member}>
            <Txt style={{ fontSize: 22 }}>💗</Txt>
            <Txt variant="title" style={{ flex: 1 }}>{member.displayName || (member.userId === userId ? 'You' : 'Your partner')}</Txt>
            {member.userId === userId && member.displayName ? <Txt variant="caption">You</Txt> : null}
          </View>
        ))}
        <Txt variant="caption" center>Together here since {new Date(couple.createdAt).toLocaleDateString()}</Txt>
      </GlassCard>
    </>
  );
}

/** Shared submit state for the small forms on this screen. */
function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (invalid: string | null, action: () => Promise<void>) => {
    if (invalid) { setError(invalid); return; }
    setBusy(true); setError(null);
    try { await action(); } catch (e) { setError(errorMessage(e)); }
    setBusy(false);
  };
  return { busy, error, submit };
}

function CreateCouple({ onCreate }: { onCreate: (name: string) => Promise<void> }) {
  const [name, setName] = useState('');
  const { busy, error, submit } = useSubmit();
  return (
    <GlassCard strong style={s.card}>
      <Txt variant="title">Start your couple</Txt>
      <Txt variant="small">Choose a name, then send the invite code to your partner.</Txt>
      <Field label="Couple name" value={name} onChangeText={setName} placeholder="Su + Buggu" maxLength={120} error={error} testID="couple-name" />
      <Button label={busy ? 'Creating…' : 'Create invite code'} icon="💌" disabled={busy} onPress={() => submit(nameError(name), () => onCreate(name.trim()))} testID="create-couple" />
    </GlassCard>
  );
}

function JoinCouple({ onAccept, replaces }: { onAccept: (code: string) => Promise<void>; replaces?: string }) {
  const [code, setCode] = useState('');
  const { busy, error, submit } = useSubmit();
  return (
    <GlassCard strong style={s.card}>
      <Txt variant="title">Join your partner</Txt>
      <Txt variant="small">{replaces ? `Did your partner send you a code too? Paste it here to join them. Their couple replaces "${replaces}", and your own code stops working.` : 'Did your partner send you a code? Paste it here to become a couple.'}</Txt>
      <Field label="Invite code" value={code} onChangeText={setCode} autoCapitalize="none" placeholder="Paste the code you received" error={error} testID="invite-code" />
      <Button variant="gold" label={busy ? 'Joining…' : 'Join'} icon="💞" disabled={busy} onPress={() => submit(inviteCodeError(code), () => onAccept(code.trim()))} testID="join-couple" />
    </GlassCard>
  );
}

function Waiting({ couple, invitation, onRotate }: { couple: Couple; invitation: Invitation | null; onRotate: () => Promise<void> }) {
  const { busy, error, submit } = useSubmit();
  const [note, setNote] = useState('');
  const share = async (code: string) => {
    const message = `Join me in our Little World 💞\nOpen "Our couple" in the app and paste this code (valid for 24 hours):\n\n${code}`;
    try {
      // most desktop browsers have no share sheet
      if (Platform.OS === 'web' && typeof navigator.share !== 'function') { await navigator.clipboard.writeText(code); setNote('Code copied.'); }
      else await Share.share({ message });
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') setNote('Could not open sharing. Press and hold the code to copy it.');
    }
  };
  return (
    <GlassCard strong style={s.card}>
      <Txt variant="script" center>{couple.name}</Txt>
      <Txt center>Waiting for your partner to join…</Txt>
      {invitation ? (
        <>
          <Txt selectable center style={s.code} testID="new-invite-code">{invitation.inviteCode}</Txt>
          <Txt variant="caption" center>Works once, until {new Date(invitation.expiresAt).toLocaleString()}. It is not shown again after you leave this screen.</Txt>
          <Button label="Share code" icon="💌" onPress={() => share(invitation.inviteCode)} testID="share-code" />
          {note ? <Txt variant="caption" center>{note}</Txt> : null}
        </>
      ) : <Txt variant="small" center>For safety, a code is only shown when it is created. If you no longer have yours, make a new one; the old code then stops working.</Txt>}
      <Button variant={invitation ? 'ghost' : 'primary'} label={busy ? 'Creating…' : 'Create a new code'} disabled={busy} onPress={() => submit(null, onRotate)} testID="rotate-code" />
      {error ? <Txt variant="bodyBold" center color={colors.danger}>{error}</Txt> : null}
    </GlassCard>
  );
}

const s = StyleSheet.create({
  card: { gap: 12, padding: 18 },
  emoji: { fontSize: 48, lineHeight: 60, textAlign: 'center' },
  member: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.7)' },
  code: { fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }), fontSize: 14, color: colors.text, padding: 14, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.8)' },
});
