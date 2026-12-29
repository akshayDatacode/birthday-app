import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { isCloudConfigured } from '../services/cloud/apiClient';
import { getCloudIdentity, isPhoneIdentity, subscribeIdentity, type CloudIdentity } from '../services/cloud/identityStore';
import { recoverGuest, signIn, signOut } from '../services/cloud/session';
import { loadJSON, saveJSON, STORAGE_KEYS } from '../services/storage';
import { useGame } from './useGame';

type AccountCtx = {
  /** false when the build has no API URL: account features stay hidden */
  configured: boolean;
  ready: boolean;
  userId: string | null;
  /** null for a guest */
  phoneNumber: string | null;
  /** signed in, but the password is needed again before anything can sync */
  expired: boolean;
  /** first launch: offer the login screen once */
  needsWelcome: boolean;
  dismissWelcome: () => void;
  signIn: (input: Parameters<typeof signIn>[0]) => Promise<void>;
  signOut: (force: boolean) => Promise<void>;
  recover: (code: Parameters<typeof recoverGuest>[0], options: Parameters<typeof recoverGuest>[1]) => Promise<void>;
};
const Ctx = createContext<AccountCtx | null>(null);

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const { current, adopt } = useGame();
  const [identity, setIdentity] = useState<CloudIdentity | null>(null);
  const [welcomeSeen, setWelcomeSeen] = useState<boolean | null>(null);
  const configured = isCloudConfigured();

  useEffect(() => {
    const unsubscribe = subscribeIdentity(setIdentity);
    // secure storage can be unavailable: the app then simply stays local
    getCloudIdentity().then(setIdentity).catch(() => {});
    loadJSON<boolean>(STORAGE_KEYS.welcomeSeen).then(seen => setWelcomeSeen(!!seen));
    return unsubscribe;
  }, []);

  const actions = useMemo(() => {
    const game = { current, adopt };
    const dismissWelcome = () => { setWelcomeSeen(true); void saveJSON(STORAGE_KEYS.welcomeSeen, true); };
    return {
      dismissWelcome,
      signIn: async (input: Parameters<typeof signIn>[0]) => { await signIn(input, game); dismissWelcome(); },
      signOut: (force: boolean) => signOut(force, game),
      recover: (code: Parameters<typeof recoverGuest>[0], options: Parameters<typeof recoverGuest>[1]) => recoverGuest(code, options, game),
    };
  }, [current, adopt]);

  const value = useMemo<AccountCtx>(() => {
    const phone = identity && isPhoneIdentity(identity) ? identity : null;
    return {
      ...actions, configured, ready: !!identity && welcomeSeen !== null, userId: identity?.userId ?? null,
      phoneNumber: phone?.phoneNumber ?? null, expired: !!phone?.expired,
      needsWelcome: configured && !!identity && !phone && welcomeSeen === false,
    };
  }, [actions, configured, identity, welcomeSeen]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccount() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAccount must be used inside <AccountProvider>');
  return c;
}
