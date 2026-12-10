/**
 * @description Metadata attached to a localized API error response.
 */
export interface ApiErrorDefinition {
  /**
   * @description L10n key used for the public error message.
   */
  message: string;

  /**
   * @description Machine-readable error code.
   */
  code: string;

  /**
   * @description Associated HTTP status code.
   */
  statusCode: number;
}

/**
 * @description Recursive object structure for organizing API error definitions.
 */
export type ApiErrorTree = {
  [key: string]: ApiErrorTree | ApiErrorDefinition;
};

/**
 * @description Dot-separated path to an API error definition in a nested error tree.
 */
export type ApiErrorPath<TTree extends ApiErrorTree> = {
  [TKey in keyof TTree & string]: TTree[TKey] extends ApiErrorDefinition
    ? TKey
    : TTree[TKey] extends ApiErrorTree
      ? `${TKey}.${ApiErrorPath<TTree[TKey]>}`
      : never;
}[keyof TTree & string];

export function isApiErrorDefinition(
  value: ApiErrorTree | ApiErrorDefinition | undefined,
): value is ApiErrorDefinition {
  return (
    typeof value === 'object' &&
    value !== null &&
    'message' in value &&
    typeof value.message === 'string' &&
    'code' in value &&
    typeof value.code === 'string' &&
    'statusCode' in value &&
    typeof value.statusCode === 'number'
  );
}

/**
 * @description Defines a validated, nested API error metadata tree.
 *
 * @template T Recursive tree where every leaf is an `ApiErrorDefinition`.
 * @param errors Nested API error metadata tree.
 * @returns The same tree, typed for later reuse.
 * @throws Error when a message key or a code repeats.
 *
 * @example
 * ```ts
 * export const OrderErrors = defineErrors({
 *   LOCKED: {
 *     message: L10n.Errors.Order.Locked,
 *     code: 'ORDER_LOCKED',
 *     statusCode: 423,
 *   },
 * });
 * ```
 */
export function defineErrors<T extends ApiErrorTree>(errors: T): T {
  assertApiErrorTree(errors);
  return errors;
}

// MARK: - Private

function assertApiErrorTree(tree: ApiErrorTree): void {
  const messages = new Set<string>();
  const codes = new Set<string>();

  visitApiErrorTree(tree, (error) => {
    if (messages.has(error.message)) throw new Error(`Duplicate API error message key: ${error.message}`);
    if (codes.has(error.code)) throw new Error(`Duplicate API error code: ${error.code}`);

    messages.add(error.message);
    codes.add(error.code);
  });
}

function visitApiErrorTree(tree: ApiErrorTree, visitor: (error: ApiErrorDefinition) => void): void {
  for (const value of Object.values(tree)) {
    if (isApiErrorDefinition(value)) {
      visitor(value);
      continue;
    }

    visitApiErrorTree(value, visitor);
  }
}
