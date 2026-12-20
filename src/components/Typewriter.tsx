import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextStyle, StyleProp } from 'react-native';
import { colors } from '../utils/theme';
import { Txt } from './Typography';

/** Types text out like a letter being written. Tap to reveal everything at once. */
export function Typewriter({ text, style, speed = 28, onDone }: { text: string; style?: StyleProp<TextStyle>; speed?: number; onDone?: () => void }) {
  const chars = useMemo(() => Array.from(text), [text]);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= chars.length) { onDone?.(); return; }
    const c = chars[n];
    const t = setTimeout(() => setN(x => x + 1), c === '\n' ? 240 : c === ',' || c === '.' ? 160 : speed);
    return () => clearTimeout(t);
  }, [n, chars]);
  const done = n >= chars.length;
  return (
    <Pressable onPress={() => setN(chars.length)} accessibilityHint="Tap to show the whole letter">
      <Text style={style}>{chars.slice(0, n).join('')}{!done ? <Text style={{ color: colors.roseGold }}>▍</Text> : null}</Text>
      {!done && <Txt variant="caption" center style={{ marginTop: 8 }}>tap to read all ❤️</Txt>}
    </Pressable>
  );
}
