import React from 'react';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import { SurpriseView, Txt } from '../../components';
import { GameProps } from '../shared';
import { SecretCode } from './SecretCode';

/** Game 7 – Secret Code Unlocker: solve relationship clues → 4-digit code → secret letter. */
export function SecretCodeGame({ onFinish }: GameProps) {
  const p = cfg.arcade.secretCode;
  return (
    <SecretCode title={p.title} clues={p.clues} code={p.code} onUnlock={n => onFinish({ won: true, score: Math.max(1, 10 - n), max: 10 })}>
      <Txt variant="label" center style={{ marginBottom: 8 }}>Vault opened 🗝️</Txt>
      <SurpriseView surprise={p.reward} />
    </SecretCode>
  );
}
