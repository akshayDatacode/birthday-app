import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  game: 'mission23:v1',
  music: 'mission23:music',
  classic: 'p', // progress of the original 5-layer journey (kept for compatibility)
  guestSlot: 'littleworld:guest-slot:v1', // this device's own progress, set aside while a phone account is signed in
  welcomeSeen: 'littleworld:welcome-seen:v1',
};

export async function loadJSON<T>(key: string): Promise<T | null> {
  try {
    const v = await AsyncStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}

// Writes are chained so an older snapshot can never land after a newer one.
let chain: Promise<unknown> = Promise.resolve();
export function saveJSON(key: string, value: unknown): Promise<unknown> {
  const data = JSON.stringify(value);
  chain = chain.then(() => AsyncStorage.setItem(key, data)).catch(() => {});
  return chain;
}

export async function removeKeys(keys: string[]) {
  try { await AsyncStorage.multiRemove(keys); } catch {}
}
