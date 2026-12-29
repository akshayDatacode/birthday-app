import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { birthdayConfig as cfg } from '../config/birthdayConfig';
import type { GameId, GiftId } from '../config/types';
import * as E from '../services/gameEngine';
import { loadJSON, removeKeys, saveJSON, STORAGE_KEYS } from '../services/storage';
import { queueProgress, queueProgressReset, recordEvents, scheduleProgressSync, syncProgress } from '../services/cloud/syncService';

const rules: E.Rules = {
  achievementReward: cfg.achievementReward,
  superstarXp: cfg.superstarXp,
  happinessQueenTaps: cfg.happinessQueenTaps,
  museumRooms: cfg.museum.length,
};

type Result = { state: E.GameState; outcome: E.Outcome };

type GameCtx = {
  ready: boolean;
  state: E.GameState;
  /** achievements unlocked recently and not yet shown as a toast */
  toastQueue: string[];
  shiftToast: () => void;
  completeMission: (id: number) => E.Outcome;
  recordGame: (game: GameId, result: { won: boolean; score: number }) => E.Outcome;
  setFlag: (flag: 'perfectQuiz' | 'secretCracked') => void;
  visitRoom: (roomId: string) => void;
  smile: () => void;
  /** no-repeat random index for a named collection */
  draw: (bagKey: string, size: number) => number;
  markTimeline: (i: number) => void;
  claimDaily: () => E.Outcome;
  buy: (gift: GiftId) => { ok: true } | { ok: false; error: E.PurchaseError };
  toggleBucket: (id: string) => boolean;
  addBucket: (text: string) => void;
  removeBucket: (id: string) => void;
  setBucketTop: (ids: string[]) => void;
  setDreamDate: (choices: string[]) => void;
  setAdventure: (a: string) => void;
  unlockLetter: (id: string) => void;
  assignChallenge: (date: string, challengeId: string) => void;
  completeChallenge: (input: Parameters<typeof E.completeChallenge>[1]) => E.Outcome;
  resetAll: () => Promise<void>;
  /** the latest state, outside of rendering */
  current: () => E.GameState;
  /** replace everything (account switch, cloud copy) without queueing an upload */
  adopt: (raw: unknown) => void;
};

const Ctx = createContext<GameCtx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<E.GameState>(E.initialState);
  const [ready, setReady] = useState(false);
  const [toastQueue, setToastQueue] = useState<string[]>([]);
  const ref = useRef(state);
  const readyRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    loadJSON<unknown>(STORAGE_KEYS.game).then(async raw => {
      const s = E.seedBucket(E.hydrate(raw), cfg.bucketList);
      ref.current = s;
      setState(s);
      setReady(true);
      readyRef.current = true;
      const cloudState = await syncProgress(s);
      if (mounted && cloudState) {
        const latest = ref.current;
        if (latest === s) {
          const restored = E.seedBucket(E.hydrate(cloudState), cfg.bucketList);
          ref.current = restored; setState(restored); await saveJSON(STORAGE_KEYS.game, restored);
        } else {
          void queueProgress(latest).then(() => scheduleProgressSync(latest));
        }
      }
    });
    const subscription = AppState.addEventListener('change', next => {
      if (next === 'active' && readyRef.current) {
        const snapshot = ref.current;
        void syncProgress(snapshot).then(cloudState => {
        if (cloudState && ref.current === snapshot) {
          const restored = E.seedBucket(E.hydrate(cloudState), cfg.bucketList);
          ref.current = restored; setState(restored); void saveJSON(STORAGE_KEYS.game, restored);
        }
        });
      }
    });
    return () => { mounted = false; subscription.remove(); };
  }, []);

  /** Apply a pure transition to the LATEST state (never a stale closure), persist, and return its result. */
  const commit = useCallback(<R,>(fn: (s: E.GameState) => { state: E.GameState } & R): R => {
    const before = ref.current;
    const res = fn(before);
    if (res.state !== ref.current) {
      ref.current = res.state;
      setState(res.state);
      saveJSON(STORAGE_KEYS.game, res.state);
      void queueProgress(res.state).then(() => scheduleProgressSync(res.state));
      recordEvents(before, res.state);
    }
    const ach = (res as unknown as Partial<Result>).outcome?.achievements;
    if (ach?.length) setToastQueue(q => [...q, ...ach]);
    return res;
  }, []);
  const now = () => Date.now();

  const api = useMemo<Omit<GameCtx, 'ready' | 'state' | 'toastQueue'>>(() => ({
    shiftToast: () => setToastQueue(q => q.slice(1)),
    completeMission: id => {
      const m = cfg.missions.find(x => x.id === id);
      if (!m) return { firstTime: false, xp: 0, coins: 0, achievements: [] };
      const surprise = m.surprise.type === 'note' ? { type: 'note' as const } : m.surprise;
      return commit(s => E.completeMission(s, { id, xp: m.xp, coins: m.coins, surprise }, rules, now())).outcome;
    },
    recordGame: (game, result) => commit(s => E.recordGame(s, game, result, cfg.arcadeReward, rules, now())).outcome,
    setFlag: flag => { commit(s => E.setFlag(s, flag, rules, now())); },
    visitRoom: id => { commit(s => E.visitMuseumRoom(s, id, rules, now())); },
    smile: () => { commit(s => E.recordSmile(s, rules, now())); },
    draw: (key, size) => commit(s => {
      const d = E.drawFromBag(s.bags[key], size);
      return { state: { ...s, bags: { ...s.bags, [key]: d.bag } }, index: d.index };
    }).index,
    markTimeline: i => { commit(s => ({ state: E.markTimeline(s, i) })); },
    claimDaily: () => commit(s => E.claimDaily(s, E.dayKey(new Date()), cfg.dailyBonusCoins)).outcome,
    buy: id => {
      const g = cfg.gifts.find(x => x.id === id);
      if (!g) return { ok: false, error: 'locked' };
      return commit(s => {
        // The Golden Ticket can only be bought after finding the golden key (mission 22).
        const r = E.purchase(s, g, now(), { mysteryCount: cfg.mysterySurprises.length, unlocked: id !== 'golden-ticket' || E.isMissionComplete(s, 22) });
        return r.ok ? { state: r.state, r: { ok: true as const } } : { state: s, r: r };
      }).r;
    },
    toggleBucket: id => commit(s => E.toggleBucket(s, id, now())).nowDone,
    addBucket: text => { commit(s => ({ state: E.addBucket(s, text, now()) })); },
    removeBucket: id => { commit(s => ({ state: E.removeBucket(s, id) })); },
    setBucketTop: ids => { commit(s => ({ state: { ...s, bucketTop: ids } })); },
    setDreamDate: choices => { commit(s => ({ state: { ...s, dreamDate: choices } })); },
    setAdventure: a => { commit(s => ({ state: { ...s, adventure: a } })); },
    unlockLetter: id => { commit(s => ({ state: E.unlockLetter(s, id) })); },
    assignChallenge: (date, challengeId) => { commit(s => ({ state: E.assignChallenge(s, date, challengeId) })); },
    completeChallenge: input => commit(s => E.completeChallenge(s, input, rules, now())).outcome,
    resetAll: async () => {
      await removeKeys([STORAGE_KEYS.game, STORAGE_KEYS.classic]);
      const s = E.seedBucket(E.initialState(), cfg.bucketList);
      ref.current = s;
      setState(s);
      setToastQueue([]);
      await queueProgressReset(s);
    },
    current: () => ref.current,
    adopt: raw => {
      const s = E.seedBucket(E.hydrate(raw), cfg.bucketList);
      ref.current = s;
      setState(s);
      setToastQueue([]);
      void saveJSON(STORAGE_KEYS.game, s);
    },
  }), [commit]);

  const value = useMemo(() => ({ ...api, ready, state, toastQueue }), [api, ready, state, toastQueue]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useGame must be used inside <GameProvider>');
  return c;
}

/** Handy derived numbers for headers & dashboards. */
export function useStats() {
  const { state } = useGame();
  return useMemo(() => {
    const lvl = E.levelFor(state.xp, cfg.levels);
    const missionsDone = E.completedMissionCount(state);
    const rewards = state.unlockedLetters.length + state.unlockedPhotos.length + state.unlockedNotes.length + Object.keys(state.purchases).length;
    return { xp: state.xp, coins: state.coins, missionsDone, rewards, badges: Object.keys(state.achievements).length, level: lvl };
  }, [state]);
}
