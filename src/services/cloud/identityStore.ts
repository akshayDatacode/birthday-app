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
export type CloudIdentity = { userId: string; recoverySecret: string; accessToken?: string };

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
export async function getCloudIdentity(): Promise<CloudIdentity> {
  const stored = await read();
  if (stored) { try { return JSON.parse(stored) as CloudIdentity; } catch {} }
  const identity = { userId: uuid(await Crypto.getRandomBytesAsync(16)), recoverySecret: hex(await Crypto.getRandomBytesAsync(32)) };
  await write(JSON.stringify(identity));
  return identity;
}
export async function saveCloudIdentity(identity: CloudIdentity) { await write(JSON.stringify(identity)); }

/** User must save this recovery bundle somewhere private before using another device. */
export async function getRecoveryBundle(): Promise<{ userId: string; recoverySecret: string }> {
  const { userId, recoverySecret } = await getCloudIdentity(); return { userId, recoverySecret };
}
export async function restoreRecoveryBundle(bundle: { userId: string; recoverySecret: string }) {
  const identity = { ...bundle };
  await write(JSON.stringify(identity));
  return identity;
}
