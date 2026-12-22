import { MapPin } from 'lucide-react';
import { formatLdrLocation } from '@/lib/ldrIntake';
import { safeExternalUrl } from '@/lib/mapLocation';
import styles from './LdrIntake.module.css';

export default function LdrRequestSummary({ data, isEn = false, color = '#f5f5f5' }) {
  if (data?.ldrEnabled !== true) return null;
  return <section className={styles.summary} style={{ '--intake-text': color }} aria-label={isEn ? 'LDR request' : 'Permintaan LDR'}>
    <h3 className={styles.summaryTitle}><MapPin size={15} aria-hidden="true" />{isEn ? 'LDR map included' : 'Peta LDR disertakan'}</h3>
    <div className={styles.summaryGrid}>
      {['Origin', 'Destination'].map((side, index) => <div key={side}>
        <span>{index === 0 ? (isEn ? 'YOUR LOCATION' : 'LOKASI KAMU') : (isEn ? 'RECIPIENT' : 'LOKASI PENERIMA')}</span>
        <strong>{formatLdrLocation(data, side, isEn ? 'Not provided' : 'Belum diisi')}</strong>
        {safeExternalUrl(data[`ldr${side}Coordinates`]) && <a href={safeExternalUrl(data[`ldr${side}Coordinates`])} target="_blank" rel="noopener noreferrer">{isEn ? 'Open location' : 'Buka lokasi'}</a>}
      </div>)}
    </div>
  </section>;
}
