import { DateTimeFormatterImpl } from '@internal/neutral/date-time/date-time-formatter';
import type { DateTimeFormatter } from '@neutral/date-time/date-time-formatter';
import type { Assembly, AssemblyContainer } from '@neutral/di/assembly';
import { Symbols } from '@neutral/di/symbols';

export class DateTimeAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<DateTimeFormatter>(Symbols.DI.Formatter.DateTime).to(DateTimeFormatterImpl);
  }
}
