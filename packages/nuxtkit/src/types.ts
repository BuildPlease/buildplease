import type { DeepRequired } from '@buildplease/core';

export type NuxtKitPublicRuntimeConfig = DeepRequired<NuxtKitOptions>;

export interface NuxtKitOptions {
  /**
   * Whether to print debug logs at runtime.
   * @default true under `nuxt dev`, false in a production build
   */
  debug: boolean;

  /** Zod i18n integration (keeps Zod's locale in sync with Nuxt i18n). */
  zodI18n: ZodI18nOptions;

  /** Error messages. */
  errors: {
    /**
     * L10n key for a generic error.
     * @default "nuxtkit.error.generic"
     * @example "error.generic"
     */
    genericErrorKey?: string;

    /** Message shown when the generic error key cannot be resolved. */
    genericMessageFallback?: string;
  };
}

/** Zod i18n options. */
export interface ZodI18nOptions {
  /**
   * Common key prefix where all Zod error strings live in your i18n files.
   *
   * @default "nuxtkit.zod"
   * @example "errors.validation.zod"
   */
  keyPrefix?: string;

  /**
   * Date-time formatting options used when rendering Zod date limits.
   *
   * @default { day: "numeric", month: "long", year: "numeric" }
   */
  dateFormat?: Intl.DateTimeFormatOptions;
}
