'use client';

import { useId } from 'react';
import { Heart } from 'lucide-react';
import { LDR_DEFAULTS, getLdrDistance } from '@/lib/ldr';
import LdrMap from './LdrMap';
import styles from './LdrSection.module.css';

export default function LdrSection({ data, locale = 'id' }) {
  const headingId = useId();
  const content = { ...LDR_DEFAULTS, ...data };
  const en = locale === 'en';
  const origin = content.ldrOriginCity?.trim() || content.ldrOriginCountry?.trim() || (en ? 'Here' : 'Di sini');
  const destination = content.ldrDestinationCity?.trim() || content.ldrDestinationCountry?.trim() || (en ? 'There' : 'Di sana');
  const distance = getLdrDistance(content);
  return (
    <section id="ldr-section" aria-labelledby={headingId} className={styles.section}>
      <div className={styles.heading}>
        <span className={styles.eyebrow}>{content.ldrPreTitle}</span>
        <h2 id={headingId}>{content.ldrTitle1}<br /><em>{content.ldrTitle2}</em></h2>
      </div>
      <div className={`theme-paper-card ${styles.card}`}>
        <div className={styles.cardTop}>
          <span>Between us</span><Heart size={15} strokeWidth={1.3} aria-hidden="true" /><span>Always connected</span>
        </div>
        <div className={styles.map}><LdrMap data={content} originLabel={origin} destinationLabel={destination} locale={locale} /></div>
        <div className={styles.locations}>
          <div><span className={styles.locationLabel}>A · {en ? 'From' : 'Dari'}</span><strong>{origin}</strong><span>{content.ldrOriginCountry !== origin ? content.ldrOriginCountry : ''}</span></div>
          <Heart className={styles.connection} size={20} strokeWidth={1} aria-hidden="true" />
          <div><span className={styles.locationLabel}>B · {en ? 'To' : 'Untuk'}</span><strong>{destination}</strong><span>{content.ldrDestinationCountry !== destination ? content.ldrDestinationCountry : ''}</span></div>
        </div>
        {distance !== null && <p className={styles.distance}>{en ? 'About' : 'Sekitar'} {distance.toLocaleString(en ? 'en-US' : 'id-ID', { maximumFractionDigits: 1 })} km <span>{en ? 'between us' : 'di antara kita'}</span></p>}
        <div className={styles.letter}>
          {content.ldrMessage && <p>{content.ldrMessage}</p>}
          {content.ldrFootnote && <span className={styles.footnote}>{content.ldrFootnote}</span>}
        </div>
      </div>
    </section>
  );
}
