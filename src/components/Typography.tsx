import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { colors, fonts } from '../utils/theme';

type Variant = 'hero' | 'h1' | 'h2' | 'title' | 'body' | 'bodyBold' | 'small' | 'caption' | 'script' | 'label' | 'italic';
type Props = TextProps & { variant?: Variant; color?: string; center?: boolean };

export function Txt({ variant = 'body', color, center, style, ...rest }: Props) {
  return <Text {...rest} style={[s.base, s[variant], color ? { color } : null, center && s.center, style]} />;
}

const s = StyleSheet.create({
  base: { color: colors.text, fontFamily: fonts.body },
  center: { textAlign: 'center' },
  hero: { fontFamily: fonts.display, fontSize: 30, lineHeight: 38 },
  h1: { fontFamily: fonts.display, fontSize: 25, lineHeight: 32 },
  h2: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
  title: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22 },
  body: { fontSize: 15, lineHeight: 22 },
  bodyBold: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 18, color: colors.textSoft },
  caption: { fontFamily: fonts.semi, fontSize: 11, lineHeight: 15, color: colors.textSoft, letterSpacing: 0.4 },
  label: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.roseGold },
  script: { fontFamily: fonts.script, fontSize: 34, lineHeight: 44, color: colors.burgundy },
  italic: { fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 26 },
});
