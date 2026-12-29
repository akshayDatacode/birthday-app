// Pure sharing helpers: the platform calls are passed in, so failures are testable.

/** Digits-only international number, or null for a placeholder / malformed value. */
export function normaliseWhatsAppNumber(raw: string): string | null {
  if (!/^[\d\s+()-]+$/.test(raw.trim())) return null;
  const digits = raw.replace(/\D/g, '').replace(/^00/, '');
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

export function buildShareMessage(c: { number: string; title: string; emoji: string; description: string; id: string; date: string; nickname: string; brand: string }): string {
  return [
    '💗 AAJ MUJHE YE CHALLENGE MILA!', '',
    `Challenge ${c.number}`, `${c.title} ${c.emoji}`, '',
    c.description, '',
    `📅 Date: ${c.date}`,
    `Mission: Make ${c.nickname} Smile ❤️`,
    `From: ${c.brand}`,
    `(ref: ${c.id})`,
  ].join('\n');
}

/** Without a valid number WhatsApp asks which chat to use. An empty message just opens the chat. */
export function whatsAppUrls(number: string | null, message: string) {
  const text = message && `text=${encodeURIComponent(message)}`;
  return {
    app: `whatsapp://send?${[number && `phone=${number}`, text].filter(Boolean).join('&')}`,
    web: `https://wa.me/${number ?? ''}${text && `?${text}`}`,
  };
}

/** 'opened' only means WhatsApp (or wa.me) opened: the user still has to press send. */
export async function openWhatsApp(rawNumber: string, message: string, open: (url: string) => Promise<unknown>, tryApp: boolean): Promise<'opened' | 'opened-no-number' | 'failed'> {
  const number = normaliseWhatsAppNumber(rawNumber);
  const urls = whatsAppUrls(number, message);
  for (const url of tryApp ? [urls.app, urls.web] : [urls.web]) {
    try { await open(url); return number ? 'opened' : 'opened-no-number'; } catch {}
  }
  return 'failed';
}

export type ImageShareDeps = {
  available: () => Promise<boolean>;
  capture: () => Promise<string>;
  share: (uri: string) => Promise<unknown>;
  remove: (uri: string) => void;
};
let lastCapture: string | null = null;

/**
 * Captures the card and opens the share sheet. The previous capture is deleted on the next share
 * (not right away: the receiving app may still be reading it).
 */
export async function shareImage(d: ImageShareDeps): Promise<'sheet-opened' | 'unavailable' | 'capture-failed' | 'share-failed'> {
  try { if (!(await d.available())) return 'unavailable'; } catch { return 'unavailable'; }
  if (lastCapture) { try { d.remove(lastCapture); } catch {} lastCapture = null; }
  let uri: string;
  try { uri = await d.capture(); } catch { return 'capture-failed'; }
  lastCapture = uri.startsWith('file:') ? uri : `file://${uri}`;
  try { await d.share(lastCapture); return 'sheet-opened'; } catch { return 'share-failed'; }
}
