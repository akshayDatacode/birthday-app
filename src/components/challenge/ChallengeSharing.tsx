import React, { useRef, useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { Challenge, ShareTheme } from '../../config/types';
import { buildShareMessage, openWhatsApp, shareImage } from '../../services/challenge/share';
import { challengeNumber, formatDate } from '../../services/challenge/selection';
import { deleteFile } from '../../services/challenge/media';
import { Button, PressableScale } from '../Button';
import { GlassCard } from '../GlassCard';
import { Txt } from '../Typography';
import { colors, radius } from '../../utils/theme';
import { ChallengeShareCard, defaultTheme, SHARE_THEMES, shareThemeLabel } from './ChallengeShareCard';

const hc = cfg.happinessChallenge;

/** Text to WhatsApp (deep link) and the card as an image (share sheet). Neither sends anything by itself. */
export function ChallengeSharing({ challenge, date }: { challenge: Challenge; date: string }) {
  const card = useRef<React.ComponentRef<typeof View>>(null);
  const [theme, setTheme] = useState<ShareTheme>(defaultTheme(challenge));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const number = challengeNumber(hc.challenges, challenge.id);

  const text = async () => {
    const message = buildShareMessage({ ...challenge, number, date: formatDate(date), nickname: hc.nickname, brand: hc.brand });
    const result = await openWhatsApp(hc.whatsappNumber, message, url => Linking.openURL(url), Platform.OS !== 'web');
    setNote(result === 'opened' ? 'WhatsApp khul gaya. Message check karke Send dabaiye.'
      : result === 'opened-no-number' ? 'Number abhi set nahi hai, isliye WhatsApp mein chat khud chuniye.'
      : 'WhatsApp nahi khul paya. Check kijiye ki wo installed hai.');
  };

  const image = async () => {
    if (busy) return;
    setBusy(true); setNote('');
    if (Platform.OS === 'web') {
      try {
        const a = document.createElement('a');
        a.href = await captureRef(card, { format: 'png', result: 'data-uri' });
        a.download = `happiness-${date}.png`;
        a.click();
        setNote('Card download ho gaya. Ab aap ise khud share kar sakte hain.');
      } catch { setNote('Card ki image nahi ban payi.'); }
    } else {
      const result = await shareImage({
        available: () => Sharing.isAvailableAsync(),
        capture: () => captureRef(card, { format: 'png', quality: 1, result: 'tmpfile' }),
        share: uri => Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share challenge card' }),
        remove: deleteFile,
      });
      setNote(result === 'sheet-opened' ? '' : result === 'capture-failed' ? 'Card ki image nahi ban payi. Dobara try kijiye.' : 'Is phone par share nahi ho paya.');
    }
    setBusy(false);
  };

  return (
    <GlassCard strong style={{ gap: 12, padding: 16 }}>
      <Txt variant="label">Share challenge</Txt>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {SHARE_THEMES.map(t => (
          <PressableScale key={t} onPress={() => setTheme(t)} accessibilityRole="button" accessibilityState={{ selected: t === theme }} testID={`theme-${t}`}
            style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1.5, borderColor: t === theme ? colors.burgundy : colors.roseGoldLight, backgroundColor: '#fff' }}>
            <Txt variant="caption">{shareThemeLabel(t)}</Txt>
          </PressableScale>
        ))}
      </View>
      <ChallengeShareCard ref={card} challenge={challenge} number={number} date={formatDate(date)} brand={hc.brand} theme={theme} />
      {hc.enableWhatsAppSharing ? <Button label="Send text on WhatsApp" icon="💬" onPress={text} testID="share-whatsapp" /> : null}
      <Button label={Platform.OS === 'web' ? 'Download card image' : 'Share card image'} icon="🖼️" variant="soft" disabled={busy} onPress={image} testID="share-image" />
      {note ? <Txt variant="small" center accessibilityLiveRegion="polite" testID="share-note">{note}</Txt> : null}
    </GlassCard>
  );
}
