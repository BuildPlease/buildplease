import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { ResponseControllerImpl } from '@src-internal/server/response-controller';
import { ServerControllerImpl } from '@src-internal/server/server-controller';

import type { ResponseController, ServerController } from '@/server';
import { Symbols } from '@/symbols';

export class ServerAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<ServerController>(Symbols.DI.Server.Controller).to(ServerControllerImpl).inSingletonScope();

    container
      .bind<ResponseController>(Symbols.DI.Server.ResponseController)
      .to(ResponseControllerImpl)
      .inSingletonScope();
  }
}
