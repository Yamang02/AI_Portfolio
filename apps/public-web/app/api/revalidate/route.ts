import { createHmac, timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { KNOWN_CACHE_TAGS } from '@/shared/cache/cache-tags';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  const requestId = request.headers.get('x-request-id');
  const secret = process.env.REVALIDATE_HMAC_SECRET;
  if (!secret) {
    console.warn(JSON.stringify({ event: 'cache_revalidate_rejected', requestId, reason: 'not-configured' }));
    return Response.json({ ok: false, error: 'not-configured' }, { status: 503 });
  }
  const timestamp = request.headers.get('x-revalidate-timestamp') ?? '';
  const signature = request.headers.get('x-revalidate-signature') ?? '';
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) {
    console.warn(JSON.stringify({ event: 'cache_revalidate_rejected', requestId, reason: 'stale' }));
    return Response.json({ ok: false, error: 'stale' }, { status: 401 });
  }
  const raw = await request.text();
  const expected = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex');
  const a = Buffer.from(expected); const b = Buffer.from(signature);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    console.warn(JSON.stringify({ event: 'cache_revalidate_rejected', requestId, reason: 'bad-signature' }));
    return Response.json({ ok: false, error: 'bad-signature' }, { status: 401 });
  }
  let requestedTags: string[] = [];
  try {
    const body = JSON.parse(raw) as { tags?: unknown };
    if (Array.isArray(body.tags)) requestedTags = body.tags.filter((t): t is string => typeof t === 'string');
  } catch {
    console.warn(JSON.stringify({ event: 'cache_revalidate_rejected', requestId, reason: 'bad-json' }));
    return Response.json({ ok: false, error: 'bad-json' }, { status: 400 });
  }
  const known = new Set<string>(KNOWN_CACHE_TAGS);
  const appliedTags = [...new Set(requestedTags.filter((t) => known.has(t)))];
  const droppedTags = [...new Set(requestedTags.filter((t) => !known.has(t)))];
  const tags = appliedTags.length > 0 ? appliedTags : ['public'];
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  console.info(JSON.stringify({ event: 'cache_revalidated', requestId, requestedTags, appliedTags: tags, droppedTags }));
  return Response.json({ ok: true, tags, droppedTags });
}
