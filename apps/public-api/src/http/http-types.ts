export interface HttpRequest {
  headers: Record<string, string | string[] | undefined>;
  method: string;
  path: string;
  header(name: string): string | undefined;
}

export interface HttpResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  once(event: 'finish', listener: () => void): this;
  status(statusCode: number): HttpResponse;
  json(body: unknown): void;
}

export type NextMiddleware = () => void;
