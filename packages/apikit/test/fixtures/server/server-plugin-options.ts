import { LoggerImpl } from '@buildplease/core/node';

import type { ConfigurationController } from '@/configuration';
import type { I18nController } from '@/i18n';
import type { ServerPluginOptions } from '@/server';

const DEFAULT_LOCALE = 'en';

export function makeServerPluginOptionsFixture(overrides: Partial<ServerPluginOptions> = {}): ServerPluginOptions {
  return {
    i18nController: makeI18nControllerFixture(),
    logger: new LoggerImpl({ enabled: false }),
    configurationController: {} as ConfigurationController,
    ...overrides,
  };
}

function makeI18nControllerFixture(): I18nController {
  return {
    configure: async () => {},
    resolveLocale: () => DEFAULT_LOCALE,
  };
}
