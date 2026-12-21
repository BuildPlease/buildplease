import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { MultipartControllerImpl } from '@src-internal/multipart/multipart-controller';
import { MultipartConverterImpl } from '@src-internal/multipart/multipart-converter';

import type { MultipartController, MultipartConverter } from '@/multipart';
import { Symbols } from '@/symbols';

export class MultipartAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<MultipartController>(Symbols.DI.Multipart.Controller).to(MultipartControllerImpl).inSingletonScope();
    container.bind<MultipartConverter>(Symbols.DI.Converter.Multipart).to(MultipartConverterImpl);
  }
}
