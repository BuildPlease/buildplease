import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { TemporaryFileRepositoryImpl } from '@src-internal/file/temporary-file-repository';

import { Symbols } from '@/symbols';

export class FileAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container
      .bind<TemporaryFileRepositoryImpl>(Symbols.DI.Repository.TemporaryFile)
      .to(TemporaryFileRepositoryImpl)
      .inSingletonScope()
      .onDeactivation((repository) => repository.close());
  }
}
