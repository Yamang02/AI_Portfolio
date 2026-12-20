import { randomUUID } from 'node:crypto';
import type { HttpRequest, HttpResponse, NextMiddleware } from './http-types';

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

export function requestIdMiddleware(
  request: HttpRequest,
  response: HttpResponse,
  next: NextMiddleware,
): void {
  const inbound = request.header('x-request-id');
  const requestId = inbound && REQUEST_ID_PATTERN.test(inbound) ? inbound : randomUUID();
  request.headers['x-request-id'] = requestId;
  response.setHeader('x-request-id', requestId);
  response.setHeader('Cache-Control', 'no-store');
  next();
}
