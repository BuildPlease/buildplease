import { TimeIntervalFormatterImpl } from '@internal/neutral/time-interval/time-interval-formatter';
import type { Assembly, AssemblyContainer } from '@neutral/di/assembly';
import { Symbols } from '@neutral/di/symbols';
import type { TimeIntervalFormatter } from '@neutral/time-interval/time-interval-formatter';

export class TimeIntervalAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind<TimeIntervalFormatter>(Symbols.DI.Formatter.TimeInterval).to(TimeIntervalFormatterImpl);
  }
}
