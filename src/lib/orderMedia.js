export function collectOrderMedia(order) {
  const urlOf = value => typeof value === 'string' ? value.trim() : typeof value?.url === 'string' ? value.url.trim() : '';
  const files = (Array.isArray(order?.photos) ? order.photos : []).flatMap((photo, index) => {
    const url = urlOf(photo);
    return url ? [{ url, folder: 'galeri', stem: String(index + 1).padStart(2, '0'), label: `File galeri ${index + 1}` }] : [];
  });
  const secret = urlOf(order?.secretPhoto);
  if (secret) files.push({ url: secret, folder: 'secret', stem: 'secret-ending', label: 'Secret media' });
  return files;
}

export function mediaArchiveName(order) {
  const id = String(order?.orderId || order?.slug || 'memoria').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
  return `media-${id}.zip`;
}
