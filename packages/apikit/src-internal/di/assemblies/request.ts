import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { RequestControllerImpl } from '@src-internal/request/request-controller';

import type { RequestController } from '@/request';
import { Symbols } from '@/symbols';

export class RequestAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<RequestController>(Symbols.DI.Server.RequestController).to(RequestControllerImpl).inSingletonScope();
  }
}
