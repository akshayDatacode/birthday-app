import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Button, GlassCard, PressableScale, Txt } from '../../components';
import { colors, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';
import { useShake } from '../shared';

const WRONG = ['Galat code 🙈', 'Nope! Clues phir se padho 🔍', 'Arre, itna bhi mushkil nahi tha 😜', 'Almost… (shayad) 🤭'];

/** Clue-based 4-digit lock. Reveal clues one by one, enter the code on a keypad. */
export function SecretCode({ title, clues, code, onUnlock, children }: { title: string; clues: string[]; code: string; onUnlock: (attempts: number) => void; children?: React.ReactNode }) {
  const [shownClues, setShownClues] = useState(1);
  const [digits, setDigits] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(false);
  const { style: shakeStyle, shake } = useShake();

  const press = (d: string) => {
    if (open) return;
    haptic.tap();
    if (d === '⌫') { setDigits(x => x.slice(0, -1)); return; }
    const next = (digits + d).slice(0, code.length);
    setDigits(next);
    if (next.length === code.length) {
      const n = attempts + 1;
      setAttempts(n);
      if (next === code) { haptic.success(); setOpen(true); setMsg(''); setTimeout(() => onUnlock(n), 900); }
      else { haptic.error(); shake(); setMsg(WRONG[(n - 1) % WRONG.length]); setTimeout(() => setDigits(''), 450); }
    }
  };

  return (
    <View style={{ gap: 14 }}>
      <GlassCard strong style={{ alignItems: 'center', gap: 8 }}>
        <Animated.Text key={open ? 'o' : 'c'} entering={ZoomIn.springify()} style={{ fontSize: 56 }}>{open ? '🔓' : '🔐'}</Animated.Text>
        <Txt variant="h2" center>{title}</Txt>
        <Animated.View style={[s.slots, shakeStyle]}>
          {Array.from({ length: code.length }, (_, i) => (
            <View key={i} style={[s.slot, digits[i] && s.slotOn, open && s.slotOpen]}><Txt variant="h1" color={open ? colors.success : colors.burgundy}>{digits[i] ?? ''}</Txt></View>
          ))}
        </Animated.View>
        {msg ? <Txt variant="small" color={colors.danger}>{msg}</Txt> : null}
      </GlassCard>

      {open ? (
        <Animated.View entering={FadeIn}>{children}</Animated.View>
      ) : (
        <>
          <View style={{ gap: 8 }}>
            {clues.slice(0, shownClues).map((c, i) => (
              <Animated.View key={i} entering={FadeInDown}><GlassCard style={{ paddingVertical: 12 }}><Txt>🔎 {c}</Txt></GlassCard></Animated.View>
            ))}
            {shownClues < clues.length && <Button variant="ghost" small label={`Reveal next clue (${shownClues}/${clues.length})`} icon="💡" onPress={() => setShownClues(n => n + 1)} testID="next-clue" />}
          </View>
          <View style={s.pad}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((d, i) => d === '' ? <View key={i} style={s.key} /> : (
              <PressableScale key={i} silent onPress={() => press(d)} style={[s.key, s.keyOn]} testID={`key-${d === '⌫' ? 'del' : d}`}>
                <Txt variant="h2">{d}</Txt>
              </PressableScale>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  slots: { flexDirection: 'row', gap: 10, marginTop: 4 },
  slot: { width: 52, height: 62, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.roseGoldLight, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  slotOn: { borderColor: colors.burgundy },
  slotOpen: { borderColor: colors.success, backgroundColor: '#E6F4EC' },
  pad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, alignSelf: 'center', width: 3 * 78 + 2 * 10 },
  key: { width: 78, height: 54, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  keyOn: { backgroundColor: 'rgba(255,255,255,0.8)', borderWidth: 1.5, borderColor: colors.glassBorder },
});
