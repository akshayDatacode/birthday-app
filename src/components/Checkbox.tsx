import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../utils/theme';
import { PressableScale } from './Button';
import { Txt } from './Typography';

export function Checkbox({ checked, onChange, label, hint, testID }: { checked: boolean; onChange: (next: boolean) => void; label: string; hint?: string; testID?: string }) {
  return (
    <PressableScale onPress={() => onChange(!checked)} scaleTo={0.98} testID={testID} role="checkbox" aria-checked={checked} accessibilityLabel={label} style={s.row}>
      <View style={[s.box, checked && s.on]}>{checked ? <Txt variant="title" color={colors.cream}>✓</Txt> : null}</View>
      <View style={{ flex: 1 }}>
        <Txt variant="bodyBold">{label}</Txt>
        {hint ? <Txt variant="small">{hint}</Txt> : null}
      </View>
    </PressableScale>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', minHeight: 44 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: colors.roseGold, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.8)' },
  on: { backgroundColor: colors.burgundy, borderColor: colors.burgundy },
});
