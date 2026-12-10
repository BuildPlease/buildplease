import type { LoggerOptions } from '@buildplease/core/node';

import type { ConfigurationController } from '@/configuration';

/**
 * @description Makes the options of the application logger from the logger and debug configuration.
 * @param configuration - Configuration of the application.
 * @returns Logger options.
 */
export function makeLoggerOptions(configuration: Pick<ConfigurationController, 'logger' | 'isDebug'>): LoggerOptions {
  const logger = configuration.logger;

  if (!logger.enabled) return { enabled: false, debug: configuration.isDebug };

  return {
    enabled: true,
    debug: configuration.isDebug,
    transports: logger.transports,
  };
}
