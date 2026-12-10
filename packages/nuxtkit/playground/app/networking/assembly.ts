import type { Assembly, AssemblyContainer } from '@buildplease/core';

import type { NuxtApp } from '#app';
import { PlaygroundHttpClient } from '~/networking/http-client';
import {
  type UnauthorizedOperation,
  UnauthorizedEndpoint,
  UnauthorizedResource,
} from '~/networking/operation/unauthorized';
import { PlaygroundUnauthorizedInterceptor } from '~/networking/unauthorized-interceptor';
import { Symbols } from '~/symbols';

export class NetworkingAssembly implements Assembly {
  public constructor(private readonly app: NuxtApp) {}

  public assemble(container: AssemblyContainer): void {
    container.bind<PlaygroundHttpClient>(Symbols.DI.Playground.Networking.HttpClient).toConstantValue(
      new PlaygroundHttpClient({
        errorInterceptor: new PlaygroundUnauthorizedInterceptor(this.app),
      }),
    );

    container.bind(UnauthorizedEndpoint).toSelf();
    container.bind<UnauthorizedOperation>(Symbols.DI.Playground.Operation.Unauthorized).to(UnauthorizedResource);
  }
}
