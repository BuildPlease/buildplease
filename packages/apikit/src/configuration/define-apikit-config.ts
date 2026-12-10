import { type EnvironmentRegistry, defineCoreConfiguration } from '@buildplease/core/node';

import type { ApiKitConfig, DefineApiKitConfigInput } from './apikit-config';

export function defineApiKitConfig<const Environments extends EnvironmentRegistry>(
  environments: Environments,
  input: DefineApiKitConfigInput,
): ApiKitConfig<Environments> {
  return defineCoreConfiguration(environments, {
    ...input,
    configurations: input.configurations ?? [],
  });
}
