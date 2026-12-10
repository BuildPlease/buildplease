import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { MultipartConverterImpl } from '@src-internal/multipart/multipart-converter';

import type { MultipartConverter } from '@/multipart';
import { Symbols } from '@/symbols';

export class MultipartAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<MultipartConverter>(Symbols.DI.Converter.Multipart).to(MultipartConverterImpl);
  }
}
