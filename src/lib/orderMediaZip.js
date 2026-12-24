import { Readable } from 'node:stream';
import yazl from 'yazl';
import { collectOrderMedia } from './orderMedia.js';

const APP_ORIGIN = 'https://anniv.for-you-always.my.id';
const MEDIA_ORIGINS = [APP_ORIGIN, 'https://always.for-you-always.my.id', 'https://cdn.for-you-always.my.id', 'https://valentine-upload.detectivecrewze.workers.dev', 'https://valentine-upload.aldoramadhan16.workers.dev'];

export class MediaZipError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

export function resolveOrderMediaUrl(value, publicMediaUrl = process.env.R2_PUBLIC_URL) {
  if (typeof value !== 'string' || (!value.startsWith('https://') && !/^\/(?:photos|uploads)\//.test(value))) throw new MediaZipError('Link media tidak valid. Periksa file di Detail Order.');
  const origins = new Set(MEDIA_ORIGINS);
  if (publicMediaUrl) {
    const configured = new URL(publicMediaUrl);
    if (configured.protocol === 'https:' && !configured.username && !configured.password && (!configured.port || configured.port === '443')) origins.add(configured.origin);
  }
  let url;
  try { url = new URL(value, APP_ORIGIN); } catch { throw new MediaZipError('Link media tidak valid. Periksa file di Detail Order.'); }
  if (url.protocol !== 'https:' || url.username || url.password || (url.port && url.port !== '443') || !origins.has(url.origin)) {
    throw new MediaZipError('Link media berasal dari penyimpanan yang tidak didukung. Periksa file di Detail Order.');
  }
  url.hash = '';
  return url.href;
}

function entryName(file, url) {
  const extension = new URL(url).pathname.match(/\.([a-zA-Z0-9]{1,10})$/)?.[1]?.toLowerCase() || 'bin';
  return `${file.folder}/${file.stem}.${extension}`;
}

async function openMedia(file, { signal, fetchMedia, publicMediaUrl }) {
  let url = file.url;
  for (let redirects = 0; redirects <= 3; redirects++) {
    url = resolveOrderMediaUrl(url, publicMediaUrl);
    const response = await fetchMedia(url, { redirect: 'manual', cache: 'no-store', signal });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      await response.body?.cancel();
      const location = response.headers.get('location');
      if (!location) break;
      url = new URL(location, url).href;
      continue;
    }
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      throw new MediaZipError(`${file.label} tidak dapat diunduh (HTTP ${response.status}). Periksa file tersebut lalu coba lagi.`, 502);
    }
    const contentType = response.headers.get('content-type') || '';
    if (/^(?:text\/html|application\/json)/i.test(contentType)) {
      await response.body.cancel();
      throw new MediaZipError(`${file.label} tidak berisi file media. Periksa link file tersebut.`, 502);
    }
    return Readable.fromWeb(response.body);
  }
  throw new MediaZipError(`${file.label} gagal diunduh karena pengalihan link. Periksa link file tersebut.`, 502);
}

// Read media one at a time and stream the ZIP, keeping large videos out of server buffers.
export async function createOrderMediaZip(order, { signal, fetchMedia = fetch, publicMediaUrl } = {}) {
  const files = collectOrderMedia(order).map(file => ({ ...file, url: resolveOrderMediaUrl(file.url, publicMediaUrl) }));
  if (!files.length) throw new MediaZipError('Order ini belum memiliki foto atau secret media.', 404);
  const abort = new AbortController();
  const combined = AbortSignal.any([abort.signal, AbortSignal.timeout(240_000), ...(signal ? [signal] : [])]);
  const options = { signal: combined, fetchMedia, publicMediaUrl };
  // Surface an initial missing/inaccessible file as a regular JSON error before streaming.
  const first = await openMedia(files[0], options);
  const zip = new yazl.ZipFile();
  let active = first;
  const track = stream => { active = stream; stream.on('error', error => zip.emit('error', error)); return stream; };
  track(first);
  zip.on('error', error => zip.outputStream.destroy(error));
  zip.outputStream.on('close', () => { abort.abort(); active?.destroy(); });
  for (const [index, file] of files.entries()) {
    zip.addReadStreamLazy(entryName(file, file.url), { compress: false }, callback => {
      if (index === 0) { callback(null, first); return; }
      openMedia(file, options).then(stream => callback(null, track(stream)), error => callback(error));
    });
  }
  zip.end();
  const iterator = zip.outputStream[Symbol.asyncIterator]();
  let finished = false;
  return new ReadableStream({
    async pull(controller) {
      try {
        const { value, done } = await iterator.next();
        if (finished) return;
        if (done) { finished = true; controller.close(); }
        else controller.enqueue(value);
      } catch (error) {
        if (!finished) { finished = true; controller.error(error); }
      }
    },
    async cancel() {
      finished = true;
      abort.abort();
      active?.destroy();
      zip.outputStream.destroy();
      try { await iterator.return?.(); } catch { /* The download was intentionally cancelled. */ }
    },
  });
}
