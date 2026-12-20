import React from 'react';
import { birthdayConfig as cfg } from '../../../config/birthdayConfig';
import type { QuizId } from '../../../config/types';
import { gameById } from '../../../games';
import { Quiz } from '../../../games/quiz/Quiz';
import { SecretCode } from '../../../games/secret-code/SecretCode';
import { useGame } from '../../../hooks/useGame';
import { Txt } from '../../../components';
import type { ActivityProps } from './types';

/** Missions that reuse an arcade game: they complete on a WIN (losing offers a retry). */
export function GameActivity({ mission, onComplete, game }: ActivityProps & { game: string }) {
  const meta = gameById(game);
  if (!meta) return <Txt>Unknown game</Txt>;
  const G = meta.component;
  return <G mode="mission" onFinish={r => { if (r.won) setTimeout(onComplete, 900); }} />;
}

/** Quiz missions complete when finished; a perfect score unlocks "Love Quiz Champion". */
export function QuizActivity({ onComplete, quiz }: ActivityProps & { quiz: QuizId }) {
  const { setFlag } = useGame();
  return (
    <Quiz quiz={cfg.quizzes[quiz]} allowReplay={false} onFinish={(score, max) => {
      if (score === max) setFlag('perfectQuiz');
      setTimeout(onComplete, 1200);
    }} />
  );
}

export function SecretHeartActivity({ onComplete }: ActivityProps) {
  const { setFlag } = useGame();
  const p = cfg.secretHeart;
  return (
    <SecretCode title={p.title} clues={p.clues} code={p.code} onUnlock={() => { setFlag('secretCracked'); onComplete(); }}>
      <Txt variant="h2" center>💗 The secret heart is open!</Txt>
    </SecretCode>
  );
}
