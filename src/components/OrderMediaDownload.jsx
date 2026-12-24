'use client';

import { useEffect, useRef, useState } from 'react';
import { collectOrderMedia, mediaArchiveName } from '@/lib/orderMedia';

export default function OrderMediaDownload({ order }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const active = useRef(null);
  useEffect(() => () => active.current?.abort(), []);
  const files = collectOrderMedia(order);
  if (!files.length) return null;

  const download = async () => {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setDownloading(true);
    setError('');
    try {
      const response = await fetch('/api/studio/media-zip', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order.isDraft ? { draftSlug: order.slug } : { orderId: order.orderId }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'ZIP gagal dibuat. Coba lagi.');
      }
      if (!response.headers.get('content-type')?.includes('application/zip')) throw new Error('ZIP gagal dibuat. Muat ulang halaman lalu coba lagi.');
      // Save only after the whole stream succeeds; never offer an incomplete ZIP.
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = response.headers.get('content-disposition')?.match(/filename="([^"]+)"/)?.[1] || mediaArchiveName(order);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure instanceof TypeError ? 'Unduhan ZIP terputus. Pastikan semua file masih bisa dibuka, lalu coba lagi.' : failure.message);
    } finally {
      if (!controller.signal.aborted) { active.current = null; setDownloading(false); }
    }
  };

  return <div style={{ textAlign: 'right', maxWidth: '100%' }}>
    <button type="button" onClick={download} disabled={downloading} aria-busy={downloading}
      style={{ background: '#3B82F620', border: '1px solid #3B82F640', borderRadius: 6, color: '#93c5fd', padding: '8px 12px', fontSize: '0.75rem', cursor: downloading ? 'wait' : 'pointer', opacity: downloading ? 0.7 : 1 }}>
      {downloading ? 'Menyiapkan ZIP…' : `Download ZIP (${files.length} file)`}
    </button>
    {order.secretPhoto && <div style={{ color: '#aaa', fontSize: '0.65rem', marginTop: 4 }}>Termasuk secret photo/video</div>}
    {error && <div role="alert" style={{ color: '#fca5a5', fontSize: '0.75rem', marginTop: 8, maxWidth: 320, lineHeight: 1.5 }}>{error}</div>}
  </div>;
}
