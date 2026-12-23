export const dynamic = 'force-dynamic';

export function GET(): Response {
  return new Response('ok', { headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' } });
}
