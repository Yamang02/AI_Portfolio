import { createHmac, timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { KNOWN_CACHE_TAGS } from '@/shared/cache/cache-tags';

export const dynamic = 'force-dynamic';

/** Admin -> Public cache invalidation. HMAC-SHA256 over `${timestamp}.${rawBody}`, secret REVALIDATE_HMAC_SECRET. */
export async function POST(request: Request): Promise<Response> {
  const secret = process.env.REVALIDATE_HMAC_SECRET;
  if (!secret) return Response.json({ ok: false, error: 'not-configured' }, { status: 503 });
  const timestamp = request.headers.get('x-revalidate-timestamp') ?? '';
  const signature = request.headers.get('x-revalidate-signature') ?? '';
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) {
    return Response.json({ ok: false, error: 'stale' }, { status: 401 });
  }
  const raw = await request.text();
  const expected = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex');
  const a = Buffer.from(expected); const b = Buffer.from(signature);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return Response.json({ ok: false, error: 'bad-signature' }, { status: 401 });
  }
  let tags: string[] = ['public'];
  try {
    const body = JSON.parse(raw) as { tags?: unknown };
    if (Array.isArray(body.tags)) tags = body.tags.filter((t): t is string => typeof t === 'string' && (KNOWN_CACHE_TAGS as readonly string[]).includes(t));
  } catch { return Response.json({ ok: false, error: 'bad-json' }, { status: 400 }); }
  if (tags.length === 0) tags = ['public'];
  for (const tag of tags) revalidateTag(tag, 'max');
  return Response.json({ ok: true, tags });
}
