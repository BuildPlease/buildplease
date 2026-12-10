import type { ConfigurationController } from '@/configuration';

export function makeConfigurationControllerFixture(values: Partial<ConfigurationController>): ConfigurationController {
  return values as ConfigurationController;
}
