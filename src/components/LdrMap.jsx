'use client';

import { useId, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Plane } from 'lucide-react';
import land from '@/data/ldr-land.json';
import { getLdrMap, buildLdrFlight, mapPointToCoordinates } from '@/lib/ldrMap';
import styles from './LdrSection.module.css';

export default function LdrMap({ data, onSelect, selectedPin = 'origin', originLabel = 'asal', destinationLabel = 'tujuan', locale = 'id' }) {
  const mapId = useId();
  const reducedMotion = useReducedMotion();
  const map = useMemo(() => getLdrMap(data, Boolean(onSelect)), [data, onSelect]);
  const origin = map.origin ? map.project(map.origin) : null;
  const destination = map.destination ? map.project(map.destination) : null;
  const route = buildLdrFlight(origin, destination);
  const landPath = useMemo(() => [-360, 0, 360].map(offset => land.map(ring => ring.map(([longitude, latitude], index) => {
    const point = map.projectRaw(longitude + offset, latitude);
    return `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }).join(' ') + 'Z').join(' ')).join(' '), [map]);
  const selectPoint = event => {
    const svg = event.currentTarget.querySelector('svg');
    const point = svg.createSVGPoint();
    const rect = svg.getBoundingClientRect();
    point.x = event.detail === 0 ? rect.x + rect.width / 2 : event.clientX;
    point.y = event.detail === 0 ? rect.y + rect.height / 2 : event.clientY;
    const local = point.matrixTransform(svg.getScreenCTM().inverse());
    onSelect(mapPointToCoordinates(local.x, local.y, map));
  };
  const graphic = (
    <svg viewBox="0 0 600 340" role="img" aria-labelledby={`${mapId}-title`} data-ldr-map="true">
      <title id={`${mapId}-title`}>{locale === 'en' ? `Map from ${originLabel} to ${destinationLabel}` : `Peta ${originLabel} ke ${destinationLabel}`}</title>
      <defs><clipPath id={`${mapId}-clip`}><rect width="600" height="340" /></clipPath></defs>
      <g clipPath={`url(#${mapId}-clip)`}>
        <g className={styles.grid} fill="none" stroke="currentColor" strokeWidth=".8">
          {[60, 120, 180, 240, 300].map(y => <path key={y} d={`M0 ${y} H600`} />)}
          {[60, 120, 180, 240, 300, 360, 420, 480, 540].map(x => <path key={x} d={`M${x} 0 V340`} />)}
        </g>
        <path className={styles.land} d={landPath} fill="currentColor" />
        {route && <path data-ldr-route="true" d={route.path} fill="none" stroke="var(--color-accent)" strokeWidth="1.7" strokeDasharray="4 7" strokeLinecap="round" />}
        {[['origin', origin, 'A'], ['destination', destination, 'B']].map(([key, point, letter]) => point && (
          <g key={key} data-ldr-pin={key} transform={`translate(${point.x} ${point.y})`}>
            <circle r={onSelect && selectedPin === key ? 14 : 11} fill="var(--color-accent)" opacity=".18" />
            <circle r="4" fill="var(--color-accent)" />
            <text y="-18" textAnchor="middle" fill="var(--color-accent)" fontSize="13" fontWeight="600">{letter}</text>
          </g>
        ))}
        {route && !onSelect && <>
          <motion.g key={route.path} className={styles.flight} data-ldr-plane="moving" aria-hidden="true"
            initial={route.points[0]}
            animate={reducedMotion ? route.points[0] : {
              x: route.points.map(point => point.x), y: route.points.map(point => point.y), rotate: route.points.map(point => point.rotate),
            }}
            transition={reducedMotion ? { duration: 0 } : { duration: 12, repeat: Infinity, repeatDelay: 1, ease: 'linear' }}
            style={{ transformOrigin: '0px 0px' }}
          >
            <g transform="rotate(45)"><Plane x="-12" y="-12" width="24" height="24" strokeWidth="1.5" fill="var(--color-surface)" /></g>
          </motion.g>
          <g className={styles.stillPlane} transform={`translate(${route.points[24].x} ${route.points[24].y}) rotate(${route.points[24].rotate + 45})`} aria-hidden="true">
            <Plane x="-12" y="-12" width="24" height="24" strokeWidth="1.5" fill="var(--color-surface)" />
          </g>
        </>}
      </g>
    </svg>
  );
  return onSelect ? (
    <button type="button" className={styles.mapPicker} onClick={selectPoint} aria-label={`Pilih titik ${selectedPin === 'origin' ? 'asal A' : 'tujuan B'} pada peta. Enter memilih tengah peta; koordinat presisi bisa diisi di kolom lokasi.`}>
      {graphic}
    </button>
  ) : graphic;
}
