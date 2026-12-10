import { useRuntimeConfig } from '#imports';
import { MODULE_CONFIG_KEY_NAME } from '#internal-shared';

import { Logger } from './logger';

export function useNuxtKit() {
  const config = useRuntimeConfig().public[MODULE_CONFIG_KEY_NAME];

  return {
    logger: new Logger(config.debug),
    config: config,
  };
}
