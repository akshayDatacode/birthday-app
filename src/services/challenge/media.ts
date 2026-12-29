import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import type { SubmissionMedia } from '../gameEngine';

// Submissions stay on this phone. Picker/recorder files live in the cache, so keep a copy in documents.
const DIR = 'happiness';
const extension = (uri: string, type: SubmissionMedia['type']) =>
  uri.match(/\.([a-z0-9]{2,5})$/i)?.[1] ?? { photo: 'jpg', audio: 'm4a', video: 'mp4' }[type];

/** Returns the saved copy, or null when it can't be kept (web, or no space). */
export async function keepMedia(media: SubmissionMedia, date: string): Promise<SubmissionMedia | null> {
  if (Platform.OS === 'web') return null;
  try {
    const dir = new Directory(Paths.document, DIR);
    dir.create({ idempotent: true, intermediates: true });
    const target = new File(dir, `${date}-${Date.now()}.${extension(media.uri, media.type)}`);
    await new File(media.uri).copy(target);
    return { type: media.type, uri: target.uri };
  } catch {
    return null;
  }
}

/**
 * The saved file's current location, or null if it isn't on this device (completed elsewhere, or web).
 * Looked up by name: iOS moves the documents folder on app updates, so a stored absolute path goes stale.
 */
export function findMedia(media: SubmissionMedia): SubmissionMedia | null {
  if (Platform.OS === 'web') return null;
  try {
    const file = new File(Paths.document, DIR, media.uri.split('/').pop() ?? '');
    return file.exists ? { type: media.type, uri: file.uri } : null;
  } catch { return null; }
}

export function deleteFile(uri: string) {
  if (Platform.OS === 'web') return;
  try { const f = new File(uri); if (f.exists) f.delete(); } catch {}
}

export function deleteChallengeMedia() {
  if (Platform.OS === 'web') return;
  try { const dir = new Directory(Paths.document, DIR); if (dir.exists) dir.delete(); } catch {}
}
