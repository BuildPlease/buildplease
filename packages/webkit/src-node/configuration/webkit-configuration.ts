import type { ConfigurationSource } from '@buildplease/core/node';

type InferFields<Fields> = {
  readonly [Key in keyof Fields]: Fields[Key] extends WebKitConfigurationValue ? string : InferFields<Fields[Key]>;
};

/**
 * @description String source made by `defineSource`.
 */
export type WebKitConfigurationValue = ConfigurationSource<string> | ConfigurationSource<string | undefined>;

/**
 * @description Configuration fields: string sources nested by key.
 */
export interface WebKitConfigurationFields {
  readonly [key: string]: WebKitConfigurationValue | WebKitConfigurationFields;
}

/**
 * @description Configuration of a web application. `webkit build` resolves its public fields into `.webkit/public.mjs`.
 */
export interface WebKitConfiguration<Public extends WebKitConfigurationFields = WebKitConfigurationFields> {
  readonly public: Public;
}

/**
 * @description Values of the public fields after `webkit build`.
 */
export type InferWebKitPublicConfiguration<Configuration extends WebKitConfiguration> = InferFields<
  Configuration['public']
>;

/**
 * @description Defines the configuration of a web application.
 * @param configuration - Configuration with its public fields.
 * @returns The configuration.
 */
export function defineWebKitConfiguration<const Public extends WebKitConfigurationFields>(
  configuration: WebKitConfiguration<Public>,
): WebKitConfiguration<Public> {
  return configuration;
}
