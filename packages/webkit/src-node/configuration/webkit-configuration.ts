import type { ConfigurationSource, EnvironmentRegistry } from '@buildplease/core/node';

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
 * @description Input of `defineWebKitConfiguration`.
 */
export interface WebKitConfigurationInput<Public extends WebKitConfigurationFields = WebKitConfigurationFields> {
  readonly public: Public;
}

/**
 * @description Configuration of a web application. `webkit build` resolves it into the `.webkit` modules.
 */
export interface WebKitConfiguration<
  Public extends WebKitConfigurationFields = WebKitConfigurationFields,
> extends WebKitConfigurationInput<Public> {
  readonly environments: EnvironmentRegistry;
}

/**
 * @description Values of the public fields after `webkit build`.
 */
export type InferWebKitPublicConfiguration<Configuration extends WebKitConfiguration> = InferFields<
  Configuration['public']
>;

/**
 * @description Defines the configuration of a web application.
 * @param environments - Environments of the application, made by `defineEnvironments`.
 * @param input - Public fields.
 * @returns The configuration.
 */
export function defineWebKitConfiguration<const Public extends WebKitConfigurationFields>(
  environments: EnvironmentRegistry,
  input: WebKitConfigurationInput<Public>,
): WebKitConfiguration<Public> {
  return { ...input, environments: environments };
}
