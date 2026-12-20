import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { SurpriseRef } from '../config/types';
import type { Outcome } from '../services/gameEngine';
import { RewardModal } from '../components/RewardModal';

export type RewardOptions = {
  emoji: string;
  title: string;
  message?: string;
  outcome?: Outcome;
  surprise?: SurpriseRef;
  /** e.g. "You already earned this reward" note on replays */
  replay?: boolean;
  primaryLabel?: string;
  onClose?: () => void;
};

type Ctx = { show: (o: RewardOptions) => void; visible: boolean };
const RewardCtx = createContext<Ctx | null>(null);

export function RewardProvider({ children }: { children: React.ReactNode }) {
  const [opts, setOpts] = useState<RewardOptions | null>(null);
  const [nonce, setNonce] = useState(0);
  const show = useCallback((o: RewardOptions) => { setOpts(o); setNonce(n => n + 1); }, []);
  const close = useCallback(() => {
    setOpts(cur => { setTimeout(() => cur?.onClose?.(), 0); return null; });
  }, []);
  const value = useMemo(() => ({ show, visible: !!opts }), [show, opts]);
  return (
    <RewardCtx.Provider value={value}>
      {children}
      <RewardModal key={nonce} options={opts} onClose={close} />
    </RewardCtx.Provider>
  );
}

export function useReward() {
  const c = useContext(RewardCtx);
  if (!c) throw new Error('useReward must be used inside <RewardProvider>');
  return c;
}
