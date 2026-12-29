import React, { useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { Challenge, ShareTheme } from '../../config/types';
import { buildShareMessage, normaliseWhatsAppNumber, openWhatsApp, shareImage } from '../../services/challenge/share';
import { challengeNumber, formatDate } from '../../services/challenge/selection';
import { Button, PressableScale } from '../Button';
import { GlassCard } from '../GlassCard';
import { Txt } from '../Typography';
import { colors, radius } from '../../utils/theme';
import { ChallengeShareCard, defaultTheme, SHARE_THEMES, shareThemeLabel } from './ChallengeShareCard';

const mc = cfg.miniChallenges;

/** Phone browsers can share the PNG too; desktop ones download it. */
async function shareOnWeb(dataUri: string, name: string): Promise<'shared' | 'downloaded'> {
  const file = new File([await (await fetch(dataUri)).blob()], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'shared'; }
    catch (e) { if ((e as Error).name === 'AbortError') return 'shared'; } // she closed the sheet
  }
  const a = document.createElement('a');
  a.href = dataUri; a.download = name; a.click();
  return 'downloaded';
}

/** The card, then the two WhatsApp steps. Nothing is ever sent without her pressing Send in WhatsApp. */
export function ChallengeSharing({ challenge, date }: { challenge: Challenge; date: string }) {
  const card = useRef<React.ComponentRef<typeof View>>(null);
  const [theme, setTheme] = useState<ShareTheme>(defaultTheme(challenge));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const number = challengeNumber(mc.challenges, challenge.id);
  const hasNumber = !!normaliseWhatsAppNumber(mc.whatsappNumber);
  const message = buildShareMessage({ ...challenge, number, date: formatDate(date), nickname: mc.nickname, brand: mc.brand });

  const whatsApp = async (text: string) => {
    const result = await openWhatsApp(mc.whatsappNumber, text, url => Linking.openURL(url), Platform.OS !== 'web');
    setNote(result === 'opened' ? '' : result === 'opened-no-number' ? `WhatsApp mein ${mc.nickname} ki chat chuniye.`
      : 'WhatsApp nahi khul paya. Check kijiye ki wo installed hai.');
  };

  const shareCard = async () => {
    if (busy) return;
    setBusy(true); setNote('');
    try {
      if (Platform.OS === 'web') {
        const result = await shareOnWeb(await captureRef(card, { format: 'png', result: 'data-uri' }), `mini-challenge-${date}.png`);
        if (result === 'downloaded') setNote('Card download ho gaya. Ab ise WhatsApp par bhejiye.');
      } else {
        const result = await shareImage({
          available: () => Sharing.isAvailableAsync(),
          capture: () => captureRef(card, { format: 'png', quality: 1, result: 'tmpfile' }),
          share: uri => Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share challenge card' }),
          remove: releaseCapture,
        });
        if (result !== 'sheet-opened') setNote('Card share nahi ho paya. Neeche se text bhej sakte hain.');
      }
    } catch { setNote('Card ki image nahi ban payi. Neeche se text bhej sakte hain.'); }
    setBusy(false);
  };

  return (
    <>
      <ChallengeShareCard ref={card} challenge={challenge} number={number} date={formatDate(date)} heading={mc.cardHeading} brand={mc.brand} theme={theme} />
      <View style={s.themes}>
        {SHARE_THEMES.map(t => (
          <PressableScale key={t} onPress={() => setTheme(t)} accessibilityRole="button" accessibilityState={{ selected: t === theme }} testID={`theme-${t}`}
            style={[s.theme, t === theme && { borderColor: colors.burgundy }]}>
            <Txt variant="caption">{shareThemeLabel(t)}</Txt>
          </PressableScale>
        ))}
      </View>

      {mc.enableWhatsAppSharing ? (
        <>
          <GlassCard strong style={s.step}>
            <Txt variant="label">Step 1 · Card share kijiye</Txt>
            <Txt variant="small">{mc.nickname} ko dikhaiye ki aaj aapko kaunsa challenge mila. WhatsApp chuniye, phir {mc.nickname} ki chat.</Txt>
            <Button label="Share my challenge card" icon="💌" disabled={busy} onPress={shareCard} testID="share-image" />
            <Button small variant="ghost" label="Ya sirf text bhejiye" onPress={() => whatsApp(message)} testID="share-whatsapp" />
          </GlassCard>
          <GlassCard strong style={s.step}>
            <Txt variant="label">Step 2 · Challenge kijiye</Txt>
            <Txt testID="how-to">{mc.howTo[challenge.doWith]}</Txt>
            {/* No prefilled text here: WhatsApp hides its mic and camera buttons while the box has text. */}
            {challenge.doWith !== 'none' ? <Button variant="soft" icon="💬" label={`Open ${mc.nickname}'s chat`} onPress={() => whatsApp(hasNumber ? '' : message)} testID="open-chat" /> : null}
          </GlassCard>
        </>
      ) : null}
      {note ? <Txt variant="small" center accessibilityLiveRegion="polite" testID="share-note">{note}</Txt> : null}
    </>
  );
}

const s = StyleSheet.create({
  themes: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  theme: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.roseGoldLight, backgroundColor: '#fff' },
  step: { gap: 10, padding: 16 },
});
