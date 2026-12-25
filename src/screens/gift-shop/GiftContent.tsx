import React from 'react';
import { birthdayConfig as cfg } from '../../config/birthdayConfig';
import type { GiftId } from '../../config/types';
import { Certificate, DownloadGift, GlassCard, GoldenTicket, SurpriseView, Txt } from '../../components';

/** What's inside each purchased gift. */
export function GiftContent({ id, pick }: { id: GiftId; pick?: number }) {
  switch (id) {
    case 'pink-heart': return <GlassCard strong><Txt style={{ fontSize: 40, textAlign: 'center' }}>💗</Txt><Txt variant="italic" center>{cfg.pinkHeartMessage}</Txt></GlassCard>;
    case 'love-letter': return <SurpriseView surprise={{ type: 'letter', id: 'shop-letter' }} />;
    case 'memory-box': return <SurpriseView surprise={{ type: 'photo', id: 'memory-box' }} />;
    case 'mystery-box': return <GlassCard strong><Txt style={{ fontSize: 40, textAlign: 'center' }}>🎁</Txt><Txt variant="italic" center>{cfg.mysterySurprises[(pick ?? 0) % cfg.mysterySurprises.length]}</Txt></GlassCard>;
    case 'birthday-crown': return <>
      <Certificate />
      <DownloadGift kind="certificate" title="Birthday Queen Certificate" heading={cfg.certificate.title} lines={[cfg.herName, cfg.certificate.body(cfg.herDisplayName), cfg.certificate.signedBy, cfg.birthday.label]} />
    </>;
    case 'golden-ticket': return <>
      <GoldenTicket />
      <DownloadGift kind="ticket" title="Golden Ticket" heading={`${cfg.goldenTicket.title} — ${cfg.goldenTicket.subtitle}`} lines={[cfg.goldenTicket.promise, cfg.goldenTicket.howToRedeem, `— ${cfg.myName}`]} />
    </>;
  }
}
