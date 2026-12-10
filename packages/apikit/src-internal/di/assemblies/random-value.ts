import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { RandomValueGeneratorImpl } from '@src-internal/random-value/random-value-generator';

import type { RandomValueGenerator } from '@/random-value';
import { Symbols } from '@/symbols';

export class RandomValueAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<RandomValueGenerator>(Symbols.DI.Generator.RandomValue).to(RandomValueGeneratorImpl);
  }
}
