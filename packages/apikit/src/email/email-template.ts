/**
 * @description Email rendered from a template file in `email.templatesPath`.
 */
export interface EmailTemplate<TData extends object = object> {
  /** Values passed to the template next to `globals`. */
  readonly data: TData;
  readonly recipient: string;
  readonly sender: string;
  readonly subject: string;
  /** Template file relative to `email.templatesPath`. The `.ejs` extension is optional. */
  readonly templatePath: string;
  /** Template file used when `templatePath` does not exist. */
  readonly fallbackPath?: string;
  readonly replyTo?: string;
}
