// Pure and deterministic: the same date + catalogue gives the same challenge on every device.
import type { Challenge } from '../../config/types';

/** Days since 1970-01-01 for a local "YYYY-MM-DD" key (UTC math, so DST can't shift it). */
export function dayNumber(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/**
 * Today's challenge: the pinned one if it is for `date` and still active, otherwise the next in rotation.
 * `previousId` is skipped when possible so two days in a row never match, even after the catalogue changes.
 */
export function selectChallenge(all: readonly Challenge[], date: string, pinned?: { date: string; challengeId: string } | null): Challenge | null {
  const active = all.filter(c => c.active);
  if (!active.length) return null;
  if (pinned?.date === date) {
    const same = active.find(c => c.id === pinned.challengeId);
    if (same) return same;
  }
  const i = ((dayNumber(date) % active.length) + active.length) % active.length;
  const previousId = pinned && pinned.date !== date && dayNumber(date) - dayNumber(pinned.date) === 1 ? pinned.challengeId : null;
  return active[i].id === previousId ? active[(i + 1) % active.length] : active[i];
}

/** "#029": the position in the full catalogue, so it doesn't shift when one is deactivated. */
export function challengeNumber(all: readonly Challenge[], id: string): string {
  return `#${String(all.findIndex(c => c.id === id) + 1).padStart(3, '0')}`;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export type SubmissionFlags = {
  enableTextSubmission: boolean; enablePhotoSubmission: boolean; enableAudioSubmission: boolean; enableVideoSubmission: boolean;
};
/** Which inputs to show: what the challenge supports AND the config allows. */
export function submissionControls(c: Challenge, f: SubmissionFlags) {
  const has = (t: Challenge['submissionTypes'][number], on: boolean) => on && c.submissionTypes.includes(t);
  return {
    text: has('text', f.enableTextSubmission),
    photo: has('photo', f.enablePhotoSubmission),
    audio: has('audio', f.enableAudioSubmission),
    video: has('video', f.enableVideoSubmission),
  };
}
