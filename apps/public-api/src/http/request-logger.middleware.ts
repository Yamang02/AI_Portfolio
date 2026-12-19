import { performance } from 'node:perf_hooks';
import type { HttpRequest, HttpResponse, NextMiddleware } from './http-types';

export function requestLoggerMiddleware(
  request: HttpRequest,
  response: HttpResponse,
  next: NextMiddleware,
): void {
  const startedAt = performance.now();
  response.once('finish', () => {
    const requestId = request.header('x-request-id') ?? 'unknown';
    console.log(JSON.stringify({
      method: request.method,
      path: request.path,
      status: response.statusCode,
      durationMs: Math.round(performance.now() - startedAt),
      requestId,
    }));
  });
  next();
}
