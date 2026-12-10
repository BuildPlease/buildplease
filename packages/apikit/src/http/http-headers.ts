import type { IncomingHttpHeaders } from 'node:http';

export const HttpHeaders = {
  accept: 'accept',
  acceptLanguage: 'accept-language',
  authorization: 'authorization',
  cacheControl: 'cache-control',
  contentType: 'content-type',
  cookie: 'cookie',
  setCookie: 'set-cookie',
  userAgent: 'user-agent',
} as const;

export interface HttpHeaders extends IncomingHttpHeaders {}
