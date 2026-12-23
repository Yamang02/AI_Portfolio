import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { API_ERROR_CODES } from './api-error-codes';
import type { HttpRequest, HttpResponse } from './http-types';

interface ErrorCauseLog {
  name: string;
  message: string;
  code?: string;
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<HttpResponse>();
    const request = http.getRequest<HttpRequest>();
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      const requestId = request.header('x-request-id') ?? 'unknown';
      // Server log only: the response body below stays generic. The message,
      // stack and cause chain (including the PostgreSQL SQLSTATE `code`,
      // e.g. 42501 permission denied, which Drizzle wraps as `cause`) are
      // what make a 5xx diagnosable from logs alone, in every environment.
      const causes = collectCauses(exception);
      const errorCode = errorCodeOf(exception)
        ?? causes.find((cause) => cause.code !== undefined)?.code;
      const logLine: Record<string, unknown> = {
        level: 'error',
        requestId,
        method: request.method,
        path: request.path,
        status,
        errorName: exception instanceof Error ? exception.name : 'UnknownError',
        message: exception instanceof Error
          ? exception.message
          : typeof exception === 'string'
            ? exception
            : `Non-Error value thrown (${typeof exception})`,
      };
      if (errorCode !== undefined) {
        logLine.errorCode = errorCode;
      }
      if (causes.length > 0) {
        logLine.causes = causes;
      }
      if (exception instanceof Error && exception.stack) {
        logLine.stack = exception.stack;
      }
      process.stderr.write(`${JSON.stringify(logLine)}\n`);
    }
    const mapped = mapError(status);
    response.status(status).json({
      code: mapped.code,
      message: mapped.message,
      data: null,
    });
  }
}

function errorCodeOf(value: unknown): string | undefined {
  if (typeof value !== 'object' || value === null || !('code' in value)) {
    return undefined;
  }
  const code = (value as { code: unknown }).code;
  return typeof code === 'string' || typeof code === 'number'
    ? String(code)
    : undefined;
}

function collectCauses(exception: unknown): ErrorCauseLog[] {
  const causes: ErrorCauseLog[] = [];
  const seen = new Set<unknown>([exception]);
  let current: unknown = exception;
  // Bounded walk: cause chains are short, and a cycle must not hang logging.
  for (let depth = 0; depth < 5; depth += 1) {
    if (typeof current !== 'object' || current === null || !('cause' in current)) {
      break;
    }
    const cause: unknown = (current as { cause: unknown }).cause;
    if (cause === undefined || cause === null || seen.has(cause)) {
      break;
    }
    seen.add(cause);
    const entry: ErrorCauseLog = {
      name: cause instanceof Error ? cause.name : 'UnknownError',
      message: cause instanceof Error
        ? cause.message
        : typeof cause === 'string'
          ? cause
          : `Non-Error cause (${typeof cause})`,
    };
    const code = errorCodeOf(cause);
    if (code !== undefined) {
      entry.code = code;
    }
    causes.push(entry);
    current = cause;
  }
  return causes;
}

function mapError(status: number): { code: string; message: string } {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return { code: API_ERROR_CODES.validation, message: 'Request validation failed.' };
    case HttpStatus.NOT_FOUND:
      return { code: API_ERROR_CODES.notFound, message: 'Resource not found.' };
    case HttpStatus.TOO_MANY_REQUESTS:
      return { code: API_ERROR_CODES.tooManyRequests, message: 'Too many requests.' };
    case HttpStatus.SERVICE_UNAVAILABLE:
      return { code: API_ERROR_CODES.serviceUnavailable, message: 'Service unavailable.' };
    case HttpStatus.INTERNAL_SERVER_ERROR:
    default:
      return { code: API_ERROR_CODES.internal, message: 'Internal server error.' };
  }
}
