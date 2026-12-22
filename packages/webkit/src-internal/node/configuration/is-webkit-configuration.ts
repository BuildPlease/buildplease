import { isPlainObject } from '@buildplease/core';
import { isConfigurationSource } from '@buildplease/core/node';
import type {
  WebKitConfiguration,
  WebKitConfigurationFields,
  WebKitConfigurationValue,
} from '@node/configuration/webkit-configuration';

const CONFIGURATION_KEYS = ['environments', 'public'];

export function isWebKitConfiguration(value: unknown): value is WebKitConfiguration {
  return (
    isPlainObject(value) &&
    Object.keys(value).every((key) => CONFIGURATION_KEYS.includes(key)) &&
    isPlainObject(value.environments) &&
    isWebKitConfigurationFields(value.public)
  );
}

export function isWebKitConfigurationValue(
  field: WebKitConfigurationValue | WebKitConfigurationFields,
): field is WebKitConfigurationValue {
  return isConfigurationSource(field);
}

function isWebKitConfigurationFields(value: unknown): value is WebKitConfigurationFields {
  return (
    isPlainObject(value) &&
    Object.values(value).every((field) => isConfigurationSource(field) || isWebKitConfigurationFields(field))
  );
}
