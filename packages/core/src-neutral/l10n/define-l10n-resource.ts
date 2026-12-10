import { clone } from '@internal/neutral/utils/clone';
import type { L10nResources } from '@neutral/l10n/l10n';
import { isPlainObject } from '@neutral/utils/object-utils';

type L10nDeepMerge<TLeft, TRight> =
  TLeft extends Record<string, unknown>
    ? TRight extends Record<string, unknown>
      ? {
          readonly [TKey in keyof TLeft | keyof TRight]: TKey extends keyof TRight
            ? TKey extends keyof TLeft
              ? L10nDeepMerge<TLeft[TKey], TRight[TKey]>
              : TRight[TKey]
            : TKey extends keyof TLeft
              ? TLeft[TKey]
              : never;
        }
      : TRight
    : TRight;

export class L10nResource<TResources extends L10nResources> {
  public constructor(public readonly resources: TResources) {}

  public extend<const TExtension extends L10nResources>(options: {
    resources: TExtension;
  }): L10nResource<L10nDeepMerge<TResources, TExtension>> {
    const resources = mergeResources(this.resources, options.resources);
    return new L10nResource(resources as L10nDeepMerge<TResources, TExtension>);
  }
}

export function defineL10nResource<const TResources extends L10nResources>(options: {
  resources: TResources;
}): L10nResource<TResources> {
  return new L10nResource(options.resources);
}

function mergeResources<TLeft extends L10nResources, TRight extends L10nResources>(
  left: TLeft,
  right: TRight,
): L10nDeepMerge<TLeft, TRight> {
  const result: Record<string, Record<string, unknown>> = {};

  mergeResource(result, left);
  mergeResource(result, right);

  return result as L10nDeepMerge<TLeft, TRight>;
}

function mergeResource(target: Record<string, unknown>, source: Readonly<Record<string, unknown>>): void {
  for (const [key, value] of Object.entries(source)) {
    const existing = Object.hasOwn(target, key) ? target[key] : undefined;

    if (isPlainObject(existing) && isPlainObject(value)) {
      mergeResource(existing, value);
      continue;
    }

    Object.defineProperty(target, key, {
      value: clone(value),
      enumerable: true,
      configurable: true,
      writable: true,
    });
  }
}
