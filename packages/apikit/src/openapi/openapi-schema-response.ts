import type { OpenAPIMediaType, OpenAPISchemaHeaders, OpenAPISchemaMediaType } from '@/openapi';

export interface OpenAPISchemaResponse {
  description: string;
  content: Partial<Record<OpenAPIMediaType, OpenAPISchemaMediaType>>;
  headers?: OpenAPISchemaHeaders;
}
