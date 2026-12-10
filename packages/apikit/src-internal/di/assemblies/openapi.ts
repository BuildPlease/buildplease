import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { OpenAPISchemaControllerImpl } from '@src-internal/openapi/openapi-schema-controller';

import type { OpenAPISchemaController } from '@/openapi';
import { Symbols } from '@/symbols';

export class OpenAPIAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<OpenAPISchemaController>(Symbols.DI.OpenAPI.SchemaController).to(OpenAPISchemaControllerImpl);
  }
}
