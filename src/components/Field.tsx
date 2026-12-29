import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { colors, fonts, radius } from '../utils/theme';
import { PressableScale } from './Button';
import { Txt } from './Typography';

type Props = TextInputProps & { label: string; error?: string | null; hint?: string; password?: boolean };

/** Labelled text input with an error line; `password` adds a show/hide button. */
export function Field({ label, error, hint, password, style, ...rest }: Props) {
  const [visible, setVisible] = useState(false);
  const note = error || hint;
  return (
    <View style={{ gap: 5 }}>
      <Txt variant="caption">{label}</Txt>
      <View style={[s.box, !!error && { borderColor: colors.danger }]}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.textFaint}
          autoCorrect={false}
          secureTextEntry={password && !visible}
          {...rest}
          style={[s.input, rest.multiline && s.multiline, style]}
        />
        {password ? (
          <PressableScale onPress={() => setVisible(v => !v)} hitSlop={8} accessibilityRole="button" accessibilityLabel={visible ? 'Hide password' : 'Show password'} style={s.eye}>
            <Txt variant="caption" color={colors.burgundy}>{visible ? 'Hide' : 'Show'}</Txt>
          </PressableScale>
        ) : null}
      </View>
      {note ? <Txt variant="caption" color={error ? colors.danger : undefined}>{note}</Txt> : null}
    </View>
  );
}

const s = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.roseGoldLight, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.8)' },
  input: { flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: 14, paddingVertical: 10, fontFamily: fonts.semi, fontSize: 16, color: colors.text },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  eye: { minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' },
});
