import type {
  ConfigurationBinding,
  ConfigurationContract,
  ConfigurationDefinition,
  ConfigurationInputFromSchema,
  ConfigurationSchema,
  EnvironmentRegistry,
} from '@buildplease/core/node';

import type { BasicAuthConfiguration } from '@/basic-auth';
import type { CorsConfiguration } from '@/cors';
import type { EmailConfiguration } from '@/email';
import type { HealthConfiguration } from '@/health';
import type { I18nConfiguration } from '@/i18n';
import type { LoggerConfiguration } from '@/logger';
import type { MetricsConfiguration } from '@/metrics';
import type { MultipartConfiguration } from '@/multipart';
import type { NotificationConfiguration } from '@/notification';
import type { ServerConfiguration } from '@/server';
import type { StaticFilesConfiguration } from '@/static-files';

// MARK: - Public

export interface DefineApiKitConfigInput {
  readonly server: InputOf<typeof ServerConfiguration>;
  readonly logger?: InputOf<typeof LoggerConfiguration>;
  readonly metrics?: InputOf<typeof MetricsConfiguration>;
  readonly health?: InputOf<typeof HealthConfiguration>;
  readonly email?: InputOf<typeof EmailConfiguration>;
  readonly notification?: InputOf<typeof NotificationConfiguration>;
  readonly i18n?: InputOf<typeof I18nConfiguration>;
  readonly staticFiles?: InputOf<typeof StaticFilesConfiguration>;
  readonly basicAuth?: InputOf<typeof BasicAuthConfiguration>;
  readonly cors?: InputOf<typeof CorsConfiguration>;
  readonly multipart?: InputOf<typeof MultipartConfiguration>;

  readonly configurations?: readonly ExtensionConfigurationBinding[];
}

export interface ApiKitConfigInput extends Omit<DefineApiKitConfigInput, 'configurations'> {
  readonly configurations: readonly ExtensionConfigurationBinding[];
}

export type ApiKitConfig<Environments extends EnvironmentRegistry = EnvironmentRegistry> = ConfigurationDefinition<
  Environments,
  ApiKitConfigInput
>;

// MARK: - Private

type InputOf<Contract extends ConfigurationContract<any, ConfigurationSchema>> =
  Contract extends ConfigurationContract<any, infer Schema> ? ConfigurationInputFromSchema<Schema> : never;

type ExtensionConfigurationBinding = ConfigurationBinding<any, any>;
