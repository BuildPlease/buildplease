import {
  type ConfigurationBinding,
  type ConfigurationContract,
  type ConfigurationInputFromSchema,
  type ConfigurationSchema,
  type ResolveConfigurationOptions,
  resolveConfiguration,
  resolveConfigurationBinding,
} from '@buildplease/core/node';

import { BasicAuthConfiguration } from '@/basic-auth';
import type { ApiKitConfig } from '@/configuration/apikit-config';
import { CorsConfiguration } from '@/cors';
import { EmailConfiguration } from '@/email';
import { HealthConfiguration } from '@/health';
import { I18nConfiguration } from '@/i18n';
import { LoggerConfiguration } from '@/logger';
import { MetricsConfiguration } from '@/metrics';
import { MultipartConfiguration } from '@/multipart';
import { NotificationConfiguration } from '@/notification';
import { ServerConfiguration } from '@/server';
import { StaticFilesConfiguration } from '@/static-files';

import { loadBuild } from './load-build';
import { loadSelectedEnvironmentConfig } from './load-selected-environment-config';

export async function initializeApiKitConfiguration(): Promise<void> {
  const build = await loadBuild();
  const loaded = await loadSelectedEnvironmentConfig<ApiKitConfig>();
  const input = loaded.config.input;
  const environment = loaded.environment;

  const resolveOptions = {
    build: build,
    environment: environment,
  };
  const configurations = await resolveApiKitConfigurations(input, resolveOptions);

  global.apikit = {
    build: build,
    environment: environment,
    configurations: configurations,
  };
}

// MARK: - Private

async function resolveApiKitConfigurations(
  config: ApiKitConfig['input'],
  options: ResolveConfigurationOptions,
): Promise<ReadonlyMap<string, unknown>> {
  const configurations = new Map<string, unknown>();

  async function resolve<Output, Schema extends ConfigurationSchema>(
    contract: ConfigurationContract<Output, Schema>,
    input: ConfigurationInputFromSchema<Schema> | undefined,
  ): Promise<void> {
    configurations.set(contract.key, await resolveConfiguration(contract, input, options));
  }

  await resolve(ServerConfiguration, config.server);
  await resolve(LoggerConfiguration, config.logger);
  await resolve(MetricsConfiguration, config.metrics);
  await resolve(HealthConfiguration, config.health);
  await resolve(EmailConfiguration, config.email);
  await resolve(NotificationConfiguration, config.notification);
  await resolve(I18nConfiguration, config.i18n);
  await resolve(StaticFilesConfiguration, config.staticFiles);
  await resolve(BasicAuthConfiguration, config.basicAuth);
  await resolve(CorsConfiguration, config.cors);
  await resolve(MultipartConfiguration, config.multipart);

  for (const [key, value] of await resolveExtensions(config.configurations, options)) {
    configurations.set(key, value);
  }

  return configurations;
}

async function resolveExtensions(
  bindings: readonly ConfigurationBinding[],
  options: ResolveConfigurationOptions,
): Promise<ReadonlyMap<string, unknown>> {
  const configurations = new Map<string, unknown>();

  for (const binding of bindings) {
    if (binding.contract.key.startsWith('apikit.')) {
      throw new Error(`Configuration key "${binding.contract.key}" is reserved for ApiKit.`);
    }

    if (configurations.has(binding.contract.key)) {
      throw new Error(`Configuration "${binding.contract.key}" is registered more than once.`);
    }

    configurations.set(binding.contract.key, await resolveConfigurationBinding(binding, options));
  }

  return configurations;
}
