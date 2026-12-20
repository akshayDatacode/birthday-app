import React, { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { GlassCard, Screen, Txt } from '../../components';
import { gameById } from '../../games';
import type { GameResult } from '../../games/shared';
import { useGame } from '../../hooks/useGame';
import { useReward } from '../../hooks/useReward';

export default function GameScreen() {
  const { game } = useLocalSearchParams<{ game: string }>();
  const meta = gameById(game ?? '');
  const { recordGame, setFlag, unlockLetter } = useGame();
  const reward = useReward();
  const [round] = useState(0);
  if (!meta) return <Screen title="Game not found"><GlassCard><Txt center>This game doesn't exist 🙈</Txt></GlassCard></Screen>;
  const G = meta.component;

  const onFinish = (r: GameResult) => {
    if (meta.id === 'secret-code' && r.won) { setFlag('secretCracked'); unlockLetter('code-letter'); }
    const o = recordGame(meta.id, { won: r.won, score: r.score });
    // Only the FIRST win pays out; replays just show the game's own result screen.
    if (o.firstTime) setTimeout(() => reward.show({ emoji: meta.emoji, title: 'First win!', message: meta.title, outcome: o }), meta.id === 'love-wheel' ? 600 : 900);
  };

  return (
    <Screen title={meta.title} subtitle={meta.tagline} showStats scroll={meta.id !== 'catch-hearts'}>
      <G key={round} mode="arcade" onFinish={onFinish} />
    </Screen>
  );
}
