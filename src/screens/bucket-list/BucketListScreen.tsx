import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { Button, Confetti, GlassCard, PressableScale, ProgressBar, Screen, Txt } from '../../components';
import { useGame } from '../../hooks/useGame';
import { useReward } from '../../hooks/useReward';
import { colors, fonts, radius } from '../../utils/theme';
import { haptic } from '../../utils/haptics';

/** 25+ future experiences: tick them off together, add your own, everything saved on the phone. */
export default function BucketListScreen() {
  const { state, toggleBucket, addBucket, removeBucket } = useGame();
  const reward = useReward();
  const [text, setText] = useState('');
  const [burst, setBurst] = useState(0);
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const list = state.bucket ?? [];
  const done = list.filter(b => b.done).length;
  const shown = list.filter(b => filter === 'all' || (filter === 'done' ? b.done : !b.done));

  const toggle = (id: string, label: string) => {
    const nowDone = toggleBucket(id);
    if (nowDone) {
      setBurst(b => b + 1);
      reward.show({ emoji: '🎉', title: 'Dream come true!', message: `"${label}" — done, together. One more memory for our museum 💞` });
    } else haptic.tap();
  };
  const add = () => { if (!text.trim()) return; addBucket(text); setText(''); haptic.success(); };
  const remove = (id: string, label: string) => {
    if (Platform.OS === 'web') { removeBucket(id); return; }
    Alert.alert('Remove this dream?', label, [{ text: 'Keep it', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => removeBucket(id) }]);
  };

  return (
    <Screen title="Our Future Bucket List" subtitle="Things we'll do together">
      {burst > 0 && <Confetti key={burst} />}
      <GlassCard strong style={{ gap: 8 }}>
        <View style={s.row}><Txt variant="h2" testID="bucket-progress">{done}/{list.length} done</Txt><Txt style={{ fontSize: 28 }}>{done === list.length && list.length ? '🏆' : '📝'}</Txt></View>
        <ProgressBar value={list.length ? done / list.length : 0} height={12} />
        {state.adventure ? <Txt variant="small">Next adventure (from the wheel): {state.adventure}</Txt> : null}
      </GlassCard>
      <GlassCard style={{ gap: 10 }}>
        <Txt variant="label">Add a new dream</Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput value={text} onChangeText={setText} placeholder="Something we must do…" placeholderTextColor={colors.textFaint} style={s.input} maxLength={120} onSubmitEditing={add} returnKeyType="done" testID="bucket-new" />
          <Button label="Add" icon="➕" small onPress={add} disabled={!text.trim()} testID="bucket-add" />
        </View>
      </GlassCard>
      <View style={s.tabs}>
        {(['all', 'todo', 'done'] as const).map(f => (
          <PressableScale key={f} onPress={() => setFilter(f)} style={[s.tab, filter === f && s.tabOn]}><Txt variant="caption" color={filter === f ? colors.cream : colors.burgundy}>{f === 'all' ? 'All' : f === 'todo' ? 'To do' : 'Done ✓'}</Txt></PressableScale>
        ))}
      </View>
      {shown.length === 0 && <GlassCard><Txt variant="italic" center>{filter === 'done' ? 'Nothing ticked yet — the best is yet to come ✨' : 'All done?! Time to dream bigger 🌠'}</Txt></GlassCard>}
      {shown.map((b, i) => {
        const top = state.bucketTop.includes(b.id);
        return (
          <Animated.View key={b.id} entering={FadeInDown.delay(Math.min(i, 12) * 25)} layout={LinearTransition}>
            <PressableScale silent onPress={() => toggle(b.id, b.text)} onLongPress={b.custom ? () => remove(b.id, b.text) : undefined} style={[s.item, b.done && s.itemDone]} testID={`bucket-item-${b.id}`} accessibilityRole="checkbox" accessibilityState={{ checked: b.done }}>
              <View style={[s.check, b.done && s.checkOn]}>{b.done ? <Txt color="#fff">✓</Txt> : null}</View>
              <View style={{ flex: 1 }}>
                <Txt style={b.done ? { textDecorationLine: 'line-through', color: colors.textSoft } : undefined}>{b.text}</Txt>
                {(top || b.custom || b.doneAt) ? <Txt variant="caption">{[top && '⭐ top pick', b.custom && 'added by you · long-press to remove', b.doneAt && `done ${new Date(b.doneAt).toLocaleDateString()}`].filter(Boolean).join(' · ')}</Txt> : null}
              </View>
            </PressableScale>
          </Animated.View>
        );
      })}
      <Txt variant="caption" center>Default count: {cfg.bucketList.length} dreams · yours are saved on this phone</Txt>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.roseGoldLight, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, color: colors.text, fontFamily: fonts.semi },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: colors.glassBorder },
  tabOn: { backgroundColor: colors.burgundy },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.72)', borderRadius: radius.md, padding: 14, borderWidth: 1, borderColor: colors.glassBorder },
  itemDone: { backgroundColor: 'rgba(255,255,255,0.45)' },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.roseGold, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.success, borderColor: colors.success },
});
