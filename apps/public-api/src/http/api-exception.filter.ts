import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { API_ERROR_CODES } from './api-error-codes';
import type { HttpRequest, HttpResponse } from './http-types';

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
      const rawErrorName = exception instanceof Error ? exception.name : 'UnknownError';
      const errorName = /^[A-Za-z_$][A-Za-z0-9_$]{0,63}$/.test(rawErrorName)
        ? rawErrorName
        : 'Error';
      const logLine: Record<string, string | number> = {
        level: 'error',
        requestId,
        method: request.method,
        path: request.path,
        status,
        errorName,
      };
      if (process.env.NODE_ENV !== 'production' && exception instanceof Error && exception.stack) {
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
