import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { CryptographyControllerImpl } from '@src-internal/cryptography/cryptography-controller';

import type { CryptographyController } from '@/cryptography';
import { Symbols } from '@/symbols';

export class CryptographyAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<CryptographyController>(Symbols.DI.Cryptography.Controller).to(CryptographyControllerImpl);
  }
}
