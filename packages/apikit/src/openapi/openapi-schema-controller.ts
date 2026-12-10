import type { OpenAPIMediaType, OpenAPISchemaHeaders, OpenAPISchemaMediaType, OpenAPISchemaResponse } from '@/openapi';

export interface OpenAPISchemaController {
  makeResponse(
    description: string,
    contents: Partial<Record<OpenAPIMediaType, OpenAPISchemaMediaType>>,
    headers?: OpenAPISchemaHeaders,
  ): OpenAPISchemaResponse;
}
