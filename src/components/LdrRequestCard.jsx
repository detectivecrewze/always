'use client';

import { useId } from 'react';
import { MapPin, ArrowUpRight } from 'lucide-react';
import styles from './LdrIntake.module.css';

export default function LdrRequestCard({ data, update, theme, isEn, onPreview }) {
  const id = useId();
  const enabled = data.ldrEnabled === true;
  return <section className={styles.card} style={{ '--intake-text': theme.text, '--intake-bg': theme.bg }} aria-labelledby={`${id}-title`}>
    <div className={styles.top}>
      <div><h3 id={`${id}-title`} className={styles.title}><MapPin size={17} aria-hidden="true" />{isEn ? 'Add an LDR map' : 'Tambahkan peta LDR'}</h3><span className={styles.optional}>{isEn ? 'Optional' : 'Opsional'}</span></div>
      <label className={styles.toggleArea}><input className={styles.switch} type="checkbox" role="switch" aria-label={isEn ? 'Add an LDR map' : 'Tambahkan peta LDR'} checked={enabled} onChange={event => update('ldrEnabled', event.target.checked)} /></label>
    </div>
    <p className={styles.description}>{isEn ? 'A map of two places, with a little plane connecting you. You can add it to any special occasion.' : 'Peta dua lokasi dengan pesawat kecil yang menghubungkan kalian. Bisa ditambahkan untuk berbagai momen spesial.'}</p>
    <button type="button" className={styles.previewButton} onClick={onPreview}>{isEn ? 'View LDR sample' : 'Lihat Contoh LDR'}<ArrowUpRight size={13} aria-hidden="true" /></button>
    {enabled && <>
      <div className={styles.locations}>
        {['Origin', 'Destination'].map((side, index) => <div key={side} className={styles.location}>
          <h3>{index === 0 ? (isEn ? 'Your location' : 'Lokasi kamu') : (isEn ? "Recipient's location" : 'Lokasi penerima')}</h3>
          {[
            ['City', isEn ? 'City / district' : 'Kota / kabupaten', isEn ? 'City or district name' : 'Nama kota atau kabupaten'],
            ['Country', isEn ? 'Country' : 'Negara', isEn ? 'Country name' : 'Nama negara'],
            ['Coordinates', isEn ? 'City Maps link (optional)' : 'Link Maps kota (opsional)', 'https://maps.app.goo.gl/...'],
          ].map(([suffix, label, placeholder]) => {
            const key = `ldr${side}${suffix}`;
            return <div key={key} className={styles.field}>
              <label htmlFor={`${id}-${key}`}>{label}</label>
              <input id={`${id}-${key}`} aria-label={`${label} · ${index === 0 ? (isEn ? 'your location' : 'lokasi kamu') : (isEn ? 'recipient' : 'penerima')}`} type="text" inputMode={suffix === 'Coordinates' ? 'url' : 'text'} maxLength={suffix === 'Coordinates' ? 2048 : 120} value={typeof data[key] === 'string' ? data[key] : ''} placeholder={placeholder} onChange={event => update(key, event.target.value)} />
            </div>;
          })}
        </div>)}
      </div>
      <p className={styles.helper}>{isEn ? 'Enter at least a city or country for each person. Unknown details can be confirmed later. Our team will confirm the final pins and distance.' : 'Isi minimal kota atau negara untuk masing-masing lokasi. Detail yang belum diketahui bisa dikonfirmasi nanti. Tim akan memastikan pin dan jarak finalnya.'}</p>
    </>}
  </section>;
}
