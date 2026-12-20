import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { birthdayConfig as cfg } from '../config/birthdayConfig';
import { loadJSON, saveJSON, STORAGE_KEYS } from '../services/storage';

type MusicCtx = {
  /** user preference (persisted) */
  enabled: boolean;
  playing: boolean;
  toggle: () => void;
  /** call from a user gesture: starts the music if enabled */
  start: () => void;
  /** temporarily silence the music (voice notes, final surprise music); balanced calls */
  hold: () => () => void;
};
const Ctx = createContext<MusicCtx | null>(null);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const player = useAudioPlayer(cfg.music.file);
  const status = useAudioPlayerStatus(player);
  const [enabled, setEnabled] = useState(cfg.music.enabled);
  const holds = useRef(0);
  const started = useRef(false);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
    player.loop = true;
    player.volume = cfg.music.volume;
    loadJSON<boolean>(STORAGE_KEYS.music).then(v => { if (typeof v === 'boolean') setEnabled(v); });
  }, [player]);

  const sync = useCallback((on: boolean) => {
    try {
      if (on && started.current && holds.current === 0) player.play();
      else player.pause();
    } catch {}
  }, [player]);

  const api = useMemo<MusicCtx>(() => ({
    enabled,
    playing: status.playing,
    start: () => { started.current = true; sync(enabled); },
    toggle: () => {
      const next = !enabled;
      started.current = true;
      setEnabled(next);
      saveJSON(STORAGE_KEYS.music, next);
      sync(next);
    },
    hold: () => {
      holds.current += 1;
      sync(enabled);
      let released = false;
      return () => {
        if (released) return;
        released = true;
        holds.current = Math.max(0, holds.current - 1);
        sync(enabled);
      };
    },
  }), [enabled, status.playing, sync]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useMusic() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useMusic must be used inside <MusicProvider>');
  return c;
}
