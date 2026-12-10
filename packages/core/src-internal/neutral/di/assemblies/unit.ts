import { UnitFormatterImpl } from '@internal/neutral/unit/unit-formatter';
import type { Assembly, AssemblyContainer } from '@neutral/di/assembly';
import { Symbols } from '@neutral/di/symbols';
import type { UnitFormatter } from '@neutral/unit/unit-formatter';

export class UnitAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<UnitFormatter>(Symbols.DI.Formatter.Unit).to(UnitFormatterImpl);
  }
}
