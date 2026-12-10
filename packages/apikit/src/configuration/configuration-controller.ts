import type { Build, Environment } from '@buildplease/core';
import type { ConfigurationContract } from '@buildplease/core/node';
import { injectable } from 'inversify';

import { type BasicAuthConfig, BasicAuthConfiguration } from '@/basic-auth';
import { type CorsConfig, CorsConfiguration } from '@/cors';
import { type EmailConfig, EmailConfiguration } from '@/email';
import { type HealthConfig, HealthConfiguration } from '@/health';
import { type I18nConfig, I18nConfiguration } from '@/i18n';
import { type LoggerConfig, LoggerConfiguration } from '@/logger';
import { type MetricsConfig, MetricsConfiguration } from '@/metrics';
import { type MultipartConfig, MultipartConfiguration } from '@/multipart';
import { type NotificationConfig, NotificationConfiguration } from '@/notification';
import { type ServerConfig, ServerConfiguration } from '@/server';
import { type StaticFilesConfig, StaticFilesConfiguration } from '@/static-files';

// MARK: - Public

export interface ConfigurationController {
  get build(): Build;
  get environment(): Environment;
  get isDebug(): boolean;

  get logger(): LoggerConfig;
  get server(): ServerConfig;
  get metrics(): MetricsConfig;
  get health(): HealthConfig;
  get email(): EmailConfig;
  get notification(): NotificationConfig;
  get i18n(): I18nConfig;
  get staticFiles(): StaticFilesConfig;
  get basicAuth(): BasicAuthConfig;
  get cors(): CorsConfig;
  get multipart(): MultipartConfig;

  get<T>(configuration: ConfigurationContract<T, any>): T;
  optional<T>(configuration: ConfigurationContract<T, any>): T | undefined;
}

@injectable()
export class ConfigurationControllerImpl implements ConfigurationController {
  public get build(): Build {
    return global.apikit.build;
  }

  public get environment(): Environment {
    return global.apikit.environment;
  }

  public get isDebug(): boolean {
    return this.server.debug;
  }

  public get logger(): LoggerConfig {
    return this.get(LoggerConfiguration);
  }

  public get server(): ServerConfig {
    return this.get(ServerConfiguration);
  }

  public get metrics(): MetricsConfig {
    return this.get(MetricsConfiguration);
  }

  public get health(): HealthConfig {
    return this.get(HealthConfiguration);
  }

  public get email(): EmailConfig {
    return this.get(EmailConfiguration);
  }

  public get notification(): NotificationConfig {
    return this.get(NotificationConfiguration);
  }

  public get i18n(): I18nConfig {
    return this.get(I18nConfiguration);
  }

  public get staticFiles(): StaticFilesConfig {
    return this.get(StaticFilesConfiguration);
  }

  public get basicAuth(): BasicAuthConfig {
    return this.get(BasicAuthConfiguration);
  }

  public get cors(): CorsConfig {
    return this.get(CorsConfiguration);
  }

  public get multipart(): MultipartConfig {
    return this.get(MultipartConfiguration);
  }

  public get<T>(configuration: ConfigurationContract<T, any>): T {
    if (!global.apikit.configurations.has(configuration.key)) {
      throw new Error(`Configuration "${configuration.key}" is missing.`);
    }

    return global.apikit.configurations.get(configuration.key) as T;
  }

  public optional<T>(configuration: ConfigurationContract<T, any>): T | undefined {
    return global.apikit.configurations.get(configuration.key) as T | undefined;
  }
}
