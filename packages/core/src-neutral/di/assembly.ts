import { DateTimeAssembly } from '@internal/neutral/di/assemblies/date-time';
import { TimeIntervalAssembly } from '@internal/neutral/di/assemblies/time-interval';
import { UnitAssembly } from '@internal/neutral/di/assemblies/unit';
import type { Container } from 'inversify';

export type AssemblyContainer = Container;

export interface Assembly {
  assemble(container: AssemblyContainer): void;
}

export class CoreAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    new DateTimeAssembly().assemble(container);
    new TimeIntervalAssembly().assemble(container);
    new UnitAssembly().assemble(container);
  }
}
