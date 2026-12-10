import { injectable } from 'inversify';

import type {
  OpenAPIMediaType,
  OpenAPISchemaController,
  OpenAPISchemaExample,
  OpenAPISchemaHeaders,
  OpenAPISchemaMediaType,
  OpenAPISchemaResponse,
} from '@/openapi';

@injectable()
export class OpenAPISchemaControllerImpl implements OpenAPISchemaController {
  makeResponse(
    description: string,
    contents: Partial<Record<OpenAPIMediaType, OpenAPISchemaMediaType>>,
    headers?: OpenAPISchemaHeaders,
  ): OpenAPISchemaResponse {
    const response: OpenAPISchemaResponse = {
      description: description,
      content: this.constructContent(contents),
      headers: headers,
    };

    return response;
  }

  private constructContent(
    contents: Partial<Record<OpenAPIMediaType, OpenAPISchemaMediaType>>,
  ): Partial<Record<OpenAPIMediaType, OpenAPISchemaMediaType>> {
    return Object.fromEntries(
      Object.entries(contents).map(([type, { schema, examples }]) => [
        type,
        { schema: schema, examples: examples ? this.constructExamples(examples) : undefined },
      ]),
    );
  }

  private constructExamples(examples: Record<string, OpenAPISchemaExample>): Record<string, OpenAPISchemaExample> {
    return Object.fromEntries(
      Object.entries(examples).map(([key, example]) => [key, { summary: example.summary, value: example.value }]),
    );
  }
}
