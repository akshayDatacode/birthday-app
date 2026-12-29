import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

type SecureStoreModule = { getItemAsync(key: string): Promise<string | null>; setItemAsync(key: string, value: string, options?: { keychainAccessible?: string }): Promise<void>; WHEN_UNLOCKED: string };
let secureStore: SecureStoreModule | null = null;
function nativeSecureStore(): SecureStoreModule {
  // Keep the native-only module lazy so the existing Expo web build does not load it.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return secureStore ??= require('expo-secure-store') as SecureStoreModule;
}

const IDENTITY_KEY = 'littleworld:cloud-identity:v1';
/** An anonymous profile, created on first launch and owned by whoever holds the recovery secret. */
export type GuestIdentity = { kind?: 'guest'; userId: string; recoverySecret: string; accessToken?: string };
/** A phone/password account. `guest` keeps this device's anonymous profile so that signing out can return to it. */
export type PhoneIdentity = { kind: 'phone'; userId: string; phoneNumber: string; accessToken: string; expired?: boolean; guest?: GuestIdentity };
export type CloudIdentity = GuestIdentity | PhoneIdentity;
export const isPhoneIdentity = (identity: CloudIdentity): identity is PhoneIdentity => identity.kind === 'phone';

const listeners = new Set<(identity: CloudIdentity) => void>();
/** Called whenever the stored identity changes (sign in, sign out, expired session). */
export function subscribeIdentity(listener: (identity: CloudIdentity) => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

async function read(): Promise<string | null> {
  return Platform.OS === 'web' ? AsyncStorage.getItem(IDENTITY_KEY) : nativeSecureStore().getItemAsync(IDENTITY_KEY);
}
async function write(value: string): Promise<void> {
  if (Platform.OS === 'web') await AsyncStorage.setItem(IDENTITY_KEY, value);
  else { const secure = nativeSecureStore(); await secure.setItemAsync(IDENTITY_KEY, value, { keychainAccessible: secure.WHEN_UNLOCKED }); }
}
function hex(bytes: Uint8Array): string { return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join(''); }
function uuid(bytes: Uint8Array): string {
  const values = Array.from(bytes.slice(0, 16)); values[6] = (values[6] & 0x0f) | 0x40; values[8] = (values[8] & 0x3f) | 0x80;
  const s = hex(new Uint8Array(values)); return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`;
}
export async function createGuestIdentity(): Promise<GuestIdentity> {
  return { userId: uuid(await Crypto.getRandomBytesAsync(16)), recoverySecret: hex(await Crypto.getRandomBytesAsync(32)) };
}
let creating: Promise<CloudIdentity> | null = null;
export async function getCloudIdentity(): Promise<CloudIdentity> {
  const stored = await read();
  if (stored) { try { return JSON.parse(stored) as CloudIdentity; } catch {} }
  // shared, so that two first-launch callers can never end up with different identities
  return creating ??= (async () => {
    try { const identity = await createGuestIdentity(); await write(JSON.stringify(identity)); return identity; }
    finally { creating = null; }
  })();
}
export async function saveCloudIdentity(identity: CloudIdentity) {
  await write(JSON.stringify(identity));
  listeners.forEach(listener => listener(identity));
}
