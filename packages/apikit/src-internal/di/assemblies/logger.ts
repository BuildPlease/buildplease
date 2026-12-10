import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { type Logger, LoggerImpl } from '@buildplease/core/node';
import { makeLoggerOptions } from '@src-internal/logger/logger-options';

import type { ConfigurationController } from '@/configuration';
import { Symbols } from '@/symbols';

export class LoggerAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container
      .bind<Logger>(Symbols.DI.Logging.Logger)
      .toDynamicValue((context) => {
        const configuration = context.get<ConfigurationController>(Symbols.DI.Configuration.Controller);

        return new LoggerImpl(makeLoggerOptions(configuration));
      })
      .inSingletonScope();
  }
}
