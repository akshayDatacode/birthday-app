import React from 'react';
import { Alert, Platform } from 'react-native';
import { Button } from './Button';

type Props = { title: string; heading: string; lines: string[]; kind: 'ticket' | 'certificate' };
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function DownloadGift({ title, heading, lines, kind }: Props) {
  const download = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      Alert.alert('Download on the web', 'Open the web version of Little World to download this keepsake.');
      return;
    }
    const body = lines.map(line => `<p>${escapeHtml(line)}</p>`).join('');
    const ticket = kind === 'ticket';
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>
      @page{size:A4;margin:20mm}*{box-sizing:border-box}body{margin:0;background:#fffaf4;color:#4a0d22;font:18px Georgia,serif;display:grid;place-items:center;min-height:100vh}
      article{width:100%;max-width:760px;padding:48px;border:${ticket?'5px double #c8922e':'8px double #c8922e'};border-radius:16px;text-align:center;background:${ticket?'linear-gradient(135deg,#f9e08b,#e6b84a,#c8922e)':'linear-gradient(135deg,#fffdf5,#fff1da)'};${ticket?'':'outline:1px dashed #c8922e;outline-offset:-18px;'} }
      h1{font-size:40px;letter-spacing:2px;margin:12px 0 22px}p{line-height:1.65;margin:14px auto;max-width:620px}.ornament{font-size:26px;color:#9a6d19}@media print{body{min-height:auto;background:white}article{max-width:none}}
      </style></head><body><article><div class="ornament">✦ ✦ ✦</div><h1>${escapeHtml(heading)}</h1>${body}<div class="ornament">✦</div></article></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <Button label="Download keepsake" icon="⬇️" variant="gold" onPress={download} testID={`download-${kind}`} />;
}
