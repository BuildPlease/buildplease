import i18next, { type TOptions } from 'i18next';

import { RequestScope } from '@/request';

export interface I18nOptions extends TOptions {}

export class I18nProvider {
  /**
   * Translates a key using i18next.
   *
   * @param key - Translation key (e.g., 'errors.INVALID_EMAIL')
   * @param options - Optional interpolation and config
   * @param locale - Locale of the text, the current one by default
   */
  static t(key: string, options: TOptions = {}, locale: string = this.currentLocale): string {
    return i18next.t(key, { ...options, lng: locale });
  }

  /**
   * Returns the locale of the active request, or the default locale outside a request.
   */
  public static get currentLocale(): string {
    return RequestScope.findMetadata()?.locale ?? i18next.language;
  }
}
