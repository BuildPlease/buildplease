/**
 * @description Whether a request sends browser credentials such as cookies, as in fetch.
 */
export type HttpRequestCredentials = 'include' | 'same-origin' | 'omit';

export interface HttpRequestOptions {
  /**
   * Fetch credentials policy for browser-managed credentials and Set-Cookie:
   * `include` allows cross-origin credentials, `same-origin` only same-origin,
   * `omit` disables them. Browser cookie and CORS policies still apply.
   * Explicit headers are not removed by this option.
   *
   * @default 'same-origin'
   */
  readonly credentials?: HttpRequestCredentials;

  /**
   * Headers included with the request.
   *
   * @default {}
   */
  readonly headers?: Readonly<Record<string, string>>;
}
