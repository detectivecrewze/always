'use client';

import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { themes, defaultTheme } from '@/lib/themes';
import { LDR_DEFAULTS } from '@/lib/ldr';
import LdrSection from './LdrSection';
import styles from './LdrIntake.module.css';

export default function LdrPreviewModal({ themeId, isEn, onClose }) {
  const id = useId();
  const closeRef = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); }
      if (event.key === 'Tab') { event.preventDefault(); closeRef.current?.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); previous?.focus?.(); };
  }, [onClose]);
  const theme = themes[themeId] || themes[defaultTheme];
  const data = {
    ...LDR_DEFAULTS,
    ldrOriginCity: isEn ? 'Example location A' : 'Lokasi Contoh A', ldrOriginCountry: '',
    ldrDestinationCity: isEn ? 'Example location B' : 'Lokasi Contoh B', ldrDestinationCountry: '',
    ldrOriginCoordinates: '-10,-18', ldrDestinationCoordinates: '30,65',
    ...(isEn ? { ldrPreTitle: 'a little map of us', ldrTitle1: 'Miles Apart,', ldrTitle2: 'Close at Heart', ldrMessage: 'Different places, but always close. There is a story I want to share with you at the end of every day. Until we meet again, let these little moments bring us together.', ldrFootnote: 'Far on the map, close at heart.' } : {}),
  };
  return createPortal(<div className={styles.overlay} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby={id} className={styles.dialog} style={{ '--color-bg': theme.bg, '--color-surface': theme.surface, '--color-text': theme.text, '--color-text-muted': theme.textMuted, '--color-accent': theme.accent }}>
      <div className={styles.dialogHeader}><div><h2 id={id}>{isEn ? 'LDR map sample' : 'Contoh Peta LDR'}</h2><p>{isEn ? 'Sample display. Our team will tailor the final locations and message to your gift.' : 'Contoh tampilan. Lokasi dan isi gift final akan disesuaikan oleh tim.'}</p></div><button ref={closeRef} type="button" className={styles.close} aria-label={isEn ? 'Close LDR preview' : 'Tutup preview LDR'} onClick={onClose}><X size={19} /></button></div>
      <div className={`gift-theme ${styles.previewBody}`} data-theme={themeId}><LdrSection data={data} locale={isEn ? 'en' : 'id'} /></div>
    </div>
  </div>, document.body);
}
