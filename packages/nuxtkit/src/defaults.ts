import { DEFAULT_ZOD_KEY_PREFIX } from './internal-shared';
import type { NuxtKitOptions } from './types';

export function makeDefaultOptions(isDevelopment: boolean) {
  return {
    debug: isDevelopment,
    zodI18n: {
      keyPrefix: DEFAULT_ZOD_KEY_PREFIX,
      dateFormat: {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      },
    },
    errors: {
      genericErrorKey: 'nuxtkit.error.generic',
      genericMessageFallback: 'Something went wrong',
    },
  } as const satisfies NuxtKitOptions;
}
