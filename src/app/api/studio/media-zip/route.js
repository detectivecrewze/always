import fs from 'node:fs';
import path from 'node:path';
import { verifySession } from '@/lib/auth';
import { isKVConfigured, getOrder, getDraft } from '@/lib/kv';
import { mediaArchiveName } from '@/lib/orderMedia';
import { createOrderMediaZip, MediaZipError } from '@/lib/orderMediaZip';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(request) {
  const errorResponse = (error, status) => Response.json({ error }, { status, headers: { 'Cache-Control': 'private, no-store' } });
  if (!await verifySession(request)) return errorResponse('Silakan login ke Studio untuk mengunduh media.', 401);
  try {
    const { orderId, draftSlug } = await request.json();
    const valid = value => typeof value === 'string' && value.length > 0 && value.length <= 200;
    if ((orderId != null && !valid(orderId)) || (draftSlug != null && !valid(draftSlug)) || (valid(orderId) ? 1 : 0) + (valid(draftSlug) ? 1 : 0) !== 1) return errorResponse('Pilih satu order atau draft yang ingin diunduh.', 400);
    let order;
    if (draftSlug) {
      order = await getDraft(draftSlug);
    } else if (isKVConfigured()) {
      order = await getOrder(orderId);
    } else {
      const file = path.join(process.cwd(), 'data', 'orders.json');
      const orders = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
      order = orders.find(value => value.orderId === orderId);
    }
    if (!order) return errorResponse('Order atau draft tidak ditemukan.', 404);
    const body = await createOrderMediaZip(order, { signal: request.signal });
    return new Response(body, { headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${mediaArchiveName(order)}"`,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    } });
  } catch (error) {
    if (error instanceof MediaZipError) return errorResponse(error.message, error.status);
    if (error instanceof SyntaxError) return errorResponse('Permintaan unduhan tidak valid.', 400);
    return errorResponse('ZIP gagal dibuat. Periksa file media lalu coba lagi.', 502);
  }
}
