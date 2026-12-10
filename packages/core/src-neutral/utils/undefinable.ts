/**
 * Allows `undefined` for every leaf value, recursively, while every key stays required.
 *
 * `Date` counts as a leaf.
 *
 * @template T The object type to transform.
 *
 * @example
 * type User = {
 *   name: string;
 *   profile: {
 *     age: number;
 *     createdAt: Date;
 *   };
 * };
 *
 * type UndefinableUser = DeepUndefinable<User>;
 * // Equivalent to:
 * // {
 * //   name: string | undefined;
 * //   profile: {
 * //     age: number | undefined;
 * //     createdAt: Date | undefined;
 * //   };
 * // }
 */
export type DeepUndefinable<T> = {
  [K in keyof T]: T[K] extends object
    ? T[K] extends Date
      ? T[K] | undefined
      : DeepUndefinable<T[K]>
    : T[K] | undefined;
};
