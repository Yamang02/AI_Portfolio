/**
 * Liveness check for the deploy platform: 200 as soon as the server answers. It reads nothing from the Public API,
 * so a slow API does not fail the Web deploy. `/` redirects to /resume and cannot serve as the check.
 */
export const dynamic = 'force-dynamic';

export function GET(): Response {
  return new Response('ok', { headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' } });
}
