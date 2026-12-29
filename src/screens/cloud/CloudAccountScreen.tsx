import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, GlassCard, Screen, Txt } from '../../components';
import { getRecoveryBundle, restoreRecoveryBundle } from '../../services/cloud/identityStore';
import { apiClient } from '../../services/cloud/apiClient';
import { colors, radius } from '../../utils/theme';

export default function CloudAccountScreen() {
  const router = useRouter();
  const [bundle, setBundle] = useState<{ userId: string; recoverySecret: string } | null>(null);
  const [restoreText, setRestoreText] = useState('');
  const [status, setStatus] = useState('');
  useEffect(() => { getRecoveryBundle().then(setBundle).catch(() => setStatus('Secure storage is unavailable on this device.')); }, []);
  const recover = async () => {
    try {
      const parsed = JSON.parse(restoreText) as { userId?: string; recoverySecret?: string };
      if (!parsed.userId || !parsed.recoverySecret) throw new Error('invalid');
      await restoreRecoveryBundle({ userId: parsed.userId, recoverySecret: parsed.recoverySecret });
      await apiClient.recover(parsed.userId, parsed.recoverySecret);
      setBundle({ userId: parsed.userId, recoverySecret: parsed.recoverySecret });
      setStatus('This device is connected. Reopen the app to load your saved progress.');
    } catch { setStatus('Could not recover that account. Check the code and try again.'); }
  };
  const exportBundle = bundle ? JSON.stringify(bundle) : '';
  return (
    <Screen title="Cloud backup" subtitle="Keep this private recovery code to use your progress on another device.">
      <GlassCard strong style={{ gap: 10 }}>
        <Txt variant="title">Your recovery code</Txt>
        <Txt variant="caption">Save this code somewhere private. Anyone with it can access this birthday profile.</Txt>
        <Txt selectable style={s.code}>{exportBundle || 'Loading secure identity…'}</Txt>
      </GlassCard>
      <GlassCard style={{ gap: 10 }}>
        <Txt variant="title">Recover on this device</Txt>
        <Txt variant="caption">Paste the full JSON recovery code from your other device.</Txt>
        <TextInput value={restoreText} onChangeText={setRestoreText} multiline autoCapitalize="none" autoCorrect={false} placeholder="Paste recovery code" placeholderTextColor={colors.textFaint} style={s.input} />
        <Button label="Connect and recover" icon="🔐" onPress={recover} disabled={!restoreText.trim()} />
      </GlassCard>
      {!!status && <Txt variant="caption" center>{status}</Txt>}
      <Button variant="ghost" label="Back to achievements" onPress={() => router.back()} />
      {Platform.OS === 'web' && <Txt variant="caption" center>Browser storage protects this code only as well as your browser profile.</Txt>}
    </Screen>
  );
}

const s = StyleSheet.create({
  code: { fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }), fontSize: 12, color: colors.text, padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.7)' },
  input: { minHeight: 96, textAlignVertical: 'top', color: colors.text, padding: 12, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.7)' },
});
