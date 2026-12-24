import test from 'node:test';
import assert from 'node:assert/strict';
import { collectOrderMedia, mediaArchiveName } from '../src/lib/orderMedia.js';
import { createOrderMediaZip, resolveOrderMediaUrl } from '../src/lib/orderMediaZip.js';

const media = name => `https://always.for-you-always.my.id/orders/qa/${name}`;

test('archive includes string/object gallery media and secret media, without music or other order data', () => {
  const files = collectOrderMedia({ photos: [media('one.JPG'), { url: media('two.mov') }, '', null], secretPhoto: { url: media('secret.PNG') }, musicUrl: media('song.mp3'), pinCode: '1234' });
  assert.equal(files.length, 3);
  assert.deepEqual(files.map(f => f.folder), ['galeri', 'galeri', 'secret']);
  assert.ok(!JSON.stringify(files).includes('song.mp3'));
});

test('secret-only and empty orders have correct file lists', () => {
  assert.equal(collectOrderMedia({ secretPhoto: media('secret.mov') }).length, 1);
  assert.deepEqual(collectOrderMedia({ photos: [] }), []);
});

test('download filename is safe and identifies order or draft', () => {
  assert.equal(mediaArchiveName({ orderId: 'ORD-QA' }), 'media-ORD-QA.zip');
  assert.equal(mediaArchiveName({ slug: '../draft\r\n' }), 'media-___draft__.zip');
});

test('only known HTTPS storage and stored local asset paths are allowed', () => {
  assert.equal(resolveOrderMediaUrl('/photos/1.jpg'), 'https://anniv.for-you-always.my.id/photos/1.jpg');
  assert.equal(resolveOrderMediaUrl(media('one.jpg?x=1#fragment')), media('one.jpg?x=1'));
  for (const url of ['http://127.0.0.1/a', 'https://127.0.0.1/a', 'https://evil.example/a', 'https://always.for-you-always.my.id.evil.example/a', 'https://name:pass@always.for-you-always.my.id/a', '//evil.example/a', '/api/orders', 'data:image/png;base64,abc', 'not-a-url']) assert.throws(() => resolveOrderMediaUrl(url));
});

test('empty archive and invalid source fail before fetching', async () => {
  const noFetch = () => { throw Error('Unexpected request'); };
  await assert.rejects(createOrderMediaZip({}, { fetchMedia: noFetch }), e => e.status === 404);
  await assert.rejects(createOrderMediaZip({ photos: ['https://evil.example/a.jpg'] }, { fetchMedia: noFetch }));
});

test('missing first media gives a useful HTTP error', async () => {
  await assert.rejects(createOrderMediaZip({ photos: [media('gone.jpg')] }, { fetchMedia: async () => new Response('Missing', { status: 404 }) }), e => e.status === 502 && /galeri 1/.test(e.message));
});

test('redirects cannot access an untrusted destination', async () => {
  let requests = 0;
  await assert.rejects(createOrderMediaZip({ photos: [media('redirect.jpg')] }, { fetchMedia: async () => { requests++; return new Response(null, { status: 302, headers: { Location: 'http://169.254.169.254/latest/' } }); } }));
  assert.equal(requests, 1);
});

test('media files are opened sequentially and archive is a real ZIP stream', async () => {
  let open = 0, maxOpen = 0;
  const stream = await createOrderMediaZip({ photos: [media('one.JPG?download=1'), media('two.MOV')], secretPhoto: media('secret.PNG') }, {
    fetchMedia: async () => { open++; maxOpen = Math.max(maxOpen, open); return new Response(new ReadableStream({ pull(controller) { controller.enqueue(new TextEncoder().encode('original bytes')); controller.close(); open--; } })); },
  });
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  assert.equal(maxOpen, 1);
  assert.equal(Buffer.from(bytes.subarray(0, 4)).toString('hex'), '504b0304');
  for (const name of ['galeri/01.jpg', 'galeri/02.mov', 'secret/secret-ending.png']) assert.ok(Buffer.from(bytes).includes(Buffer.from(name)));
});

test('a missing secret file rejects the entire download instead of yielding an incomplete ZIP', async () => {
  const stream = await createOrderMediaZip({ photos: [media('one.jpg')], secretPhoto: media('secret.mov') }, { fetchMedia: async url => url.includes('secret') ? new Response(null, { status: 404 }) : new Response('photo') });
  await assert.rejects(new Response(stream).arrayBuffer());
});

test('upstream read failure rejects ZIP and is handled', async () => {
  const stream = await createOrderMediaZip({ photos: [media('one.jpg')] }, { fetchMedia: async () => new Response(new ReadableStream({ pull(controller) { controller.error(new Error('Read interrupted')); } })) });
  await assert.rejects(new Response(stream).arrayBuffer());
});

test('cancelling a download closes its source without writing into a closed Web Stream', async () => {
  let cancelled = false;
  const stream = await createOrderMediaZip({ photos: [media('one.mov')] }, {
    fetchMedia: async () => new Response(new ReadableStream({
      async pull(controller) { await new Promise(resolve => setTimeout(resolve, 5)); if (!cancelled) controller.enqueue(new Uint8Array(1024)); },
      cancel() { cancelled = true; },
    })),
  });
  const reader = stream.getReader();
  await reader.read();
  await reader.cancel();
  assert.equal(cancelled, true);
});
