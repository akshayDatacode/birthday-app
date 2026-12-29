import React from 'react';
import { ScrollView, StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { colors, gradients } from '../utils/theme';
import { PressableScale } from './Button';
import { FloatingHearts } from './FloatingHearts';
import { Txt } from './Typography';
import { useStats } from '../hooks/useGame';
import { goBack } from '../navigation/goBack';

type Props = {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  scroll?: boolean;
  /** show XP / coin chips in the header */
  showStats?: boolean;
  hearts?: number;
  colors?: readonly [string, string, ...string[]];
  dark?: boolean;
  right?: React.ReactNode;
  /** override the back action (e.g. leave a sub-step first) */
  onBack?: () => void;
  hideBack?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
};

export function BackButton({ onPress, dark }: { onPress?: () => void; dark?: boolean }) {
  const router = useRouter();
  const back = onPress ?? (() => goBack(router));
  return (
    <PressableScale onPress={back} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back" testID="back" style={[s.back, dark && s.backDark]}>
      <Txt style={[s.backIc, dark && { color: colors.cream }]}>‹</Txt>
    </PressableScale>
  );
}

export function StatChips() {
  const { xp, coins } = useStats();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      <View style={s.chip}><Txt variant="caption" color={colors.burgundy}>⭐ {xp}</Txt></View>
      <View style={s.chip} testID="coin-chip"><Txt variant="caption" color={colors.burgundy}>🪙 {coins}</Txt></View>
    </View>
  );
}

/** Standard screen: romantic gradient, ambient hearts, safe areas, header with back button. */
export function Screen({ title, subtitle, children, scroll = true, showStats, hearts = 8, colors: grad, dark, right, onBack, hideBack, contentStyle }: Props) {
  const insets = useSafeAreaInsets();
  const body = scroll ? (
    <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 32 }, contentStyle]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      {children}
    </ScrollView>
  ) : (
    <View style={[s.content, { flex: 1, paddingBottom: insets.bottom + 16 }, contentStyle]}>{children}</View>
  );
  return (
    <View style={s.root}>
      <LinearGradient colors={grad ?? (dark ? gradients.night : gradients.background)} style={StyleSheet.absoluteFill} />
      {hearts > 0 && <FloatingHearts count={hearts} opacity={dark ? 0.35 : 0.45} />}
      <View style={[s.header, { paddingTop: insets.top + 6 }]}>
        {!hideBack ? <BackButton onPress={onBack} dark={dark} /> : <View style={{ width: 40 }} />}
        <View style={{ flex: 1 }}>
          {title ? <Txt variant="h2" numberOfLines={1} color={dark ? colors.cream : undefined}>{title}</Txt> : null}
          {subtitle ? <Txt variant="caption" numberOfLines={1} color={dark ? colors.roseGoldLight : undefined}>{subtitle}</Txt> : null}
        </View>
        {right ?? (showStats ? <StatChips /> : null)}
      </View>
      {body}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingBottom: 8 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.6)', borderWidth: 1, borderColor: colors.glassBorder, alignItems: 'center', justifyContent: 'center' },
  backDark: { backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.25)' },
  backIc: { fontSize: 30, lineHeight: 34, marginTop: -4, color: colors.burgundy },
  content: { paddingHorizontal: 16, paddingTop: 6, gap: 14 },
  chip: { backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: colors.glassBorder },
});
