import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Checkbox, Field, GlassCard, PressableScale, Screen, Txt } from '../../components';
import { useAccount } from '../../hooks/useAccount';
import { useGame } from '../../hooks/useGame';
import { goBack } from '../../navigation/goBack';
import { apiClient, errorMessage } from '../../services/cloud/apiClient';
import { hasProgress, nameError, passwordError, phoneError } from '../../services/cloud/accountRules';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

type Mode = 'login' | 'signup';

/** Phone + password login and sign-up. Also the optional first-launch screen. */
export default function LoginScreen() {
  const router = useRouter();
  const { state } = useGame();
  const { phoneNumber, expired, needsWelcome, dismissWelcome, signIn, configured } = useAccount();
  const [mode, setMode] = useState<Mode>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [keep, setKeep] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  const signup = mode === 'signup' && !phoneNumber;
  const phoneValue = phoneNumber ?? phone;
  const errors = {
    name: signup && name.trim() ? nameError(name) : null,
    phone: phoneError(phoneValue),
    password: signup ? passwordError(password) : password ? null : 'Enter your password.',
  };
  // New accounts normally want this phone's progress; an existing account already has its own.
  const includeLocal = keep ?? signup;

  const leave = () => { if (needsWelcome) { dismissWelcome(); router.replace('/'); } else goBack(router); };
  const submit = async () => {
    setChecked(true);
    setFailure('');
    if (busy || errors.name || errors.phone || errors.password) return;
    setBusy(true);
    try {
      await signIn({ phoneNumber: phoneValue, password, create: signup, includeLocal: includeLocal && hasProgress(state) });
      // The account exists by now: a name that fails to save can be set again on the account screen.
      if (signup && name.trim()) await apiClient.updateDisplayName(name.trim()).catch(() => {});
      haptic.success();
      router.replace(needsWelcome ? '/' : '/cloud-account');
    } catch (error) {
      setFailure(errorMessage(error));
      setBusy(false);
    }
  };

  if (!configured) return <Screen title="Log in"><GlassCard><Txt center>Accounts are not set up in this build. Your progress is saved on this phone.</Txt></GlassCard></Screen>;
  if (phoneNumber && !expired && !busy) {
    return (
      <Screen title="Log in">
        <GlassCard strong style={s.card}>
          <Txt center>You are logged in as {phoneNumber}.</Txt>
          <Button label="Go to my account" onPress={() => router.replace('/cloud-account')} />
        </GlassCard>
      </Screen>
    );
  }
  return (
    <Screen title={signup ? 'Create account' : phoneNumber ? 'Log in again' : 'Log in'} hideBack={needsWelcome} onBack={leave}>
      <View style={s.hero}>
        <Txt style={{ fontSize: 52, lineHeight: 64 }}>💞</Txt>
        <Txt variant="script" center>Little World</Txt>
        <Txt variant="small" center>Log in to keep your progress safe and pair with your partner.</Txt>
      </View>
      <GlassCard strong style={s.card}>
        {!phoneNumber ? (
          <View style={s.tabs} role="tablist">
            {(['login', 'signup'] as const).map(m => (
              <PressableScale key={m} role="tab" aria-selected={mode === m} testID={`tab-${m}`} disabled={busy} style={[s.tab, mode === m && s.tabOn]}
                onPress={() => { setMode(m); setChecked(false); setFailure(''); }}>
                <Txt variant="title" center color={mode === m ? colors.cream : colors.burgundy}>{m === 'login' ? 'Log in' : 'Sign up'}</Txt>
              </PressableScale>
            ))}
          </View>
        ) : <Txt variant="small">Your session has expired. Enter your password to carry on syncing.</Txt>}
        {signup ? <Field label="Your name (optional)" value={name} onChangeText={setName} placeholder="What your partner will see" autoComplete="name" maxLength={120} error={checked ? errors.name : null} testID="name" /> : null}
        <Field label="Phone number" value={phoneValue} onChangeText={setPhone} editable={!phoneNumber && !busy} placeholder="+91 98765 43210" keyboardType="phone-pad" autoComplete="tel" maxLength={32}
          hint={phoneNumber ? undefined : 'Include your country code.'} error={checked ? errors.phone : null} testID="phone" />
        <Field label="Password" password value={password} onChangeText={setPassword} editable={!busy} autoCapitalize="none" autoComplete={signup ? 'new-password' : 'current-password'} maxLength={128}
          hint={signup ? 'At least 12 characters. It cannot be reset, so keep it somewhere safe.' : undefined} error={checked ? errors.password : null} onSubmitEditing={submit} returnKeyType="go" testID="password" />
        {!phoneNumber && hasProgress(state) ? (
          <Checkbox testID="include-local" checked={includeLocal} onChange={setKeep} label="Add this phone's progress to my account"
            hint={includeLocal ? 'XP, missions and rewards from this phone are merged in.' : 'It stays on this phone and comes back when you log out.'} />
        ) : null}
        {failure ? <Txt variant="bodyBold" color={colors.danger} accessibilityLiveRegion="polite" testID="login-error">{failure}</Txt> : null}
        <Button testID="submit" label={busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'} disabled={busy} onPress={submit} />
      </GlassCard>
      {needsWelcome ? (
        <>
          <Button testID="skip-login" variant="ghost" label="Continue without an account" disabled={busy} onPress={leave} />
          <Txt variant="caption" center>You can log in later from the 👤 button on the home screen.</Txt>
        </>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: 'center', gap: 2, paddingVertical: 8 },
  card: { gap: 14, padding: 18 },
  tabs: { flexDirection: 'row', gap: 6, padding: 4, borderRadius: radius.pill, backgroundColor: colors.blush },
  tab: { flex: 1, minHeight: 44, justifyContent: 'center', borderRadius: radius.pill },
  tabOn: { backgroundColor: colors.burgundy },
});
