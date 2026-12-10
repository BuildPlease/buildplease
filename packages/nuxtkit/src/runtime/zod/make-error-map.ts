import type { Composer } from 'vue-i18n';
import type { $ZodErrorMap, $ZodIssueInvalidValue, $ZodRawIssue } from 'zod/v4/core';

import { useNuxtKit } from '#internal-runtime';
import { DEFAULT_ZOD_KEY_PREFIX, findLanguage } from '#internal-shared';

type Bound = 'minimum' | 'maximum' | 'above' | 'below' | 'exact';
type MessageValues = Record<string, string>;

const SELECTION_MINIMUM_VALUES = 2;

export function makeErrorMap(i18n: Composer): $ZodErrorMap {
  const { config } = useNuxtKit();
  const { keyPrefix, dateFormat } = config.zodI18n;

  function translate(key: string, values: MessageValues = {}): string | undefined {
    let path = `${keyPrefix}.${key}`;
    if (keyPrefix !== DEFAULT_ZOD_KEY_PREFIX) {
      const locale = i18n.locale.value;
      const fallbackPath = `${DEFAULT_ZOD_KEY_PREFIX}.${key}`;
      if (!i18n.te(path, locale) && (i18n.te(fallbackPath, locale) || !i18n.te(path))) {
        path = fallbackPath;
      }
    }

    if (!i18n.te(path)) return undefined;
    const translated = i18n.t(path, values, { missingWarn: false, fallbackWarn: false });
    return translated && translated !== path ? translated : undefined;
  }

  function message(key: string, values?: MessageValues): string | undefined {
    return translate(key, values) ?? translate('invalid');
  }

  function messageLocale(): string {
    const locale = i18n.locale.value;
    const messageLanguage = translate('language');
    if (!messageLanguage || findLanguage(locale) === messageLanguage) return locale;

    return messageLanguage;
  }

  function boundMessage(origin: string, bound: Bound, limit: number | bigint): string | undefined {
    const locale = messageLocale();

    switch (origin) {
      case 'date': {
        const date = new Date(Number(limit));
        if (Number.isNaN(date.getTime())) return message('invalid');
        return message(`date.${bound}`, { date: new Intl.DateTimeFormat(locale, dateFormat).format(date) });
      }
      case 'string':
      case 'array':
      case 'map':
      case 'set': {
        const noun = origin === 'string' ? 'length' : 'items';
        const category = new Intl.PluralRules(locale).select(Number(limit));
        const count = formatNumber(locale, limit);
        return (
          translate(`${noun}.${bound}.${category}`, { count: count }) ??
          message(`${noun}.${bound}.other`, { count: count })
        );
      }
      case 'file': {
        const size = new Intl.NumberFormat(locale, { style: 'unit', unit: 'byte', unitDisplay: 'long' }).format(limit);
        return message(`file.${bound}`, { size: size });
      }
      case 'number':
      case 'int':
      case 'bigint':
        return message(`value.${bound}`, { value: formatNumber(locale, limit) });
      default:
        return message('invalid');
    }
  }

  return (issue) => {
    switch (issue.code) {
      case 'invalid_type':
        if (issue.input === undefined) return message('empty');
        if (issue.expected === 'int') return message('integer');
        return message('invalid');

      case 'too_small':
        if (
          issue.origin === 'string' &&
          issue.input === '' &&
          issue.minimum === 1 &&
          !issue.exact &&
          issue.inclusive !== false
        ) {
          return message('empty');
        }
        return boundMessage(
          issue.origin,
          issue.exact ? 'exact' : issue.inclusive === false ? 'above' : 'minimum',
          issue.minimum,
        );

      case 'too_big':
        return boundMessage(
          issue.origin,
          issue.exact ? 'exact' : issue.inclusive === false ? 'below' : 'maximum',
          issue.maximum,
        );

      case 'invalid_format': {
        if (issue.format === 'starts_with' && typeof issue.prefix === 'string') {
          return message('format.starts_with', { prefix: issue.prefix });
        }
        if (issue.format === 'ends_with' && typeof issue.suffix === 'string') {
          return message('format.ends_with', { suffix: issue.suffix });
        }
        if (issue.format === 'includes' && typeof issue.includes === 'string') {
          return message('format.includes', { includes: issue.includes });
        }

        const format = issue.format.startsWith('uuid') || issue.format === 'guid' ? 'identifier' : issue.format;
        return translate(`format.${format}`) ?? message('format.invalid');
      }

      case 'invalid_value':
        if (issue.schema?._zod.def.type === 'file') return message('file.type');
        return message(isSelection(issue) ? 'selection' : 'invalid');

      case 'not_multiple_of':
        return message('multiple_of', { divisor: formatNumber(messageLocale(), issue.divisor) });

      case 'invalid_key':
      case 'invalid_element':
      case 'unrecognized_keys':
        return message('entries');

      case 'invalid_union':
      case 'custom':
      default:
        return message('invalid');
    }
  };
}

function isSelection(issue: $ZodRawIssue<$ZodIssueInvalidValue>): boolean {
  const type = issue.schema?._zod.def.type;
  if (type === 'enum') return true;
  return type === 'literal' && issue.values.length >= SELECTION_MINIMUM_VALUES;
}

function formatNumber(locale: string, value: number | bigint): string {
  const options = typeof value === 'number' ? { maximumSignificantDigits: 21 } : undefined;
  return new Intl.NumberFormat(locale, options).format(value);
}
