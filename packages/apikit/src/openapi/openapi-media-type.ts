import type { OpenAPISchemaExample } from '@/openapi';

export type OpenAPIMediaType =
  | 'application/json'
  | 'application/xml'
  | 'application/x-www-form-urlencoded'
  | 'multipart/form-data'
  | 'text/plain; charset=utf-8'
  | 'text/html'
  | 'application/pdf'
  | 'image/png';

export interface OpenAPISchemaMediaType {
  schema: unknown;
  examples?: Record<string, OpenAPISchemaExample>;
}
