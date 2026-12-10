import { clone } from '@internal/neutral/utils/clone';
import { readEnvironmentVariable } from '@internal/node/configuration/environment-variable';
import type { Build } from '@neutral/build';
import type { Environment } from '@neutral/environment';
import { isPlainObject } from '@neutral/utils/object-utils';
import {
  type ConfigurationBinding,
  type ConfigurationContract,
  type ConfigurationDefinition,
  type ConfigurationField,
  type ConfigurationInputFromSchema,
  type ConfigurationSchema,
  type InferConfigurationDefinition,
  isConfigurationBinding,
  isConfigurationField,
} from '@node/configuration/configuration';
import {
  type ConfigurationResolveContext,
  type ConfigurationSource,
  isConfigurationSource,
} from '@node/configuration/source';

// MARK: - Public

export interface ResolveConfigurationOptions {
  readonly build?: Build;
  readonly environment?: Environment;
}

export async function resolveConfigurationDefinition<Definition extends ConfigurationDefinition<any>>(
  definition: Definition,
  context: ConfigurationResolveContext<keyof Definition['environments'] & string>,
): Promise<InferConfigurationDefinition<Definition>> {
  const resolveContext = requireResolveContext(context, 'config');

  return resolveValue(definition.input, resolveContext, 'config') as Promise<InferConfigurationDefinition<Definition>>;
}

export async function resolveConfiguration<Output, Schema extends ConfigurationSchema>(
  contract: ConfigurationContract<Output, Schema>,
  input: ConfigurationInputFromSchema<Schema> | undefined,
  options: ResolveConfigurationOptions = {},
): Promise<Output> {
  const context = makeContext(options);

  return resolveSchema(contract.schema, input, context, contract.key) as Promise<Output>;
}

export async function resolveConfigurationBinding<Output>(
  binding: ConfigurationBinding<Output>,
  options: ResolveConfigurationOptions = {},
): Promise<Output> {
  return resolveConfiguration(binding.contract, binding.input, options);
}

// MARK: - Private

type InternalResolveContext = Omit<ConfigurationResolveContext, 'build' | 'environment'> & {
  readonly build?: Build;
  readonly environment?: Environment;
};

function makeContext(options: ResolveConfigurationOptions): InternalResolveContext {
  return {
    build: options.build,
    environment: options.environment,
  };
}

async function resolveSchema(
  schema: ConfigurationSchema,
  input: unknown,
  context: InternalResolveContext,
  path: string,
): Promise<unknown> {
  if (isConfigurationField(schema)) return resolveField(schema, input, context, path);

  const resolvedInput = await resolveValue(input, context, path);
  const source = resolvedInput ?? {};

  if (!isPlainObject(source)) {
    throw new Error(`${path} must be object.`);
  }

  const result: Record<string, unknown> = {};

  for (const [key, childSchema] of Object.entries(schema)) {
    result[key] = await resolveSchema(childSchema, source[key], context, `${path}.${key}`);
  }

  return result;
}

async function resolveField(
  field: ConfigurationField<unknown, boolean, unknown>,
  input: unknown,
  context: InternalResolveContext,
  path: string,
): Promise<unknown> {
  const resolved = await resolveValue(input, context, path);

  if (resolved === undefined || resolved === null) {
    if (field.hasDefault) return clone(field.defaultValue);
    if (!field.required) return undefined;

    throw new Error(`Missing required configuration: ${path}`);
  }

  return field.parse(resolved, path);
}

async function resolveValue(input: unknown, context: InternalResolveContext, path: string): Promise<unknown> {
  if (isConfigurationSource(input)) return resolveSource(input, context, path);
  if (isConfigurationBinding(input)) return resolveConfigurationBinding(input, context);

  if (Array.isArray(input)) {
    return Promise.all(input.map((item, index) => resolveValue(item, context, `${path}[${index}]`)));
  }

  if (isPlainObject(input)) {
    const result: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(input)) {
      result[key] = await resolveValue(value, context, `${path}.${key}`);
    }

    return result;
  }

  return input;
}

async function resolveSource(
  source: ConfigurationSource,
  context: InternalResolveContext,
  path: string,
): Promise<unknown> {
  let value: unknown;

  switch (source.kind) {
    case 'env': {
      const { name } = source.options as { readonly name: string };

      value = readEnvironmentVariable(name);
      break;
    }

    case 'by-environment': {
      const environment = requireEnvironment(context, path);
      const { cases } = source.options as { readonly cases: Record<string, unknown> };

      if (!Object.prototype.hasOwnProperty.call(cases, environment.name)) {
        throw new Error(`${path} has no value for environment "${environment.name}".`);
      }

      value = await resolveValue(cases[environment.name], context, path);
      break;
    }

    case 'compute': {
      const resolveContext = requireResolveContext(context, path);
      const { compute } = source.options as {
        readonly compute: (context: ConfigurationResolveContext) => unknown | Promise<unknown>;
      };

      value = await compute(resolveContext);
      break;
    }

    case 'static': {
      const { value: raw } = source.options as { readonly value: unknown };

      value = raw;
      break;
    }

    case 'required': {
      const { source: nested, message } = source.options as {
        readonly source: ConfigurationSource;
        readonly message?: string;
      };
      const resolved = await resolveSource(nested, context, path);

      if (resolved === undefined || resolved === null) {
        throw new Error(message ?? `Missing required configuration: ${path}`);
      }

      value = resolved;
      break;
    }

    case 'default': {
      const { source: nested, value: defaultValue } = source.options as {
        readonly source: ConfigurationSource;
        readonly value: unknown;
      };
      const resolved = await resolveSource(nested, context, path);

      value = resolved === undefined || resolved === null ? clone(defaultValue) : resolved;
      break;
    }
  }

  for (const transform of source.transforms) {
    value = await transform(value);
  }

  return value;
}

function requireEnvironment(context: InternalResolveContext | undefined, path: string): Environment {
  if (!context?.environment) throw new Error(`${path} requires runtime environment.`);

  return context.environment;
}

function requireResolveContext(
  context: InternalResolveContext | ConfigurationResolveContext | undefined,
  path: string,
): ConfigurationResolveContext {
  if (!context?.environment) throw new Error(`${path} requires runtime environment.`);
  if (!context.build) throw new Error(`${path} requires build.`);

  return context as ConfigurationResolveContext;
}
