/**
 * Recursively makes all properties of an object type optional, including nested objects.
 *
 * This is useful when you want to construct partial configuration or input objects,
 * where any depth of nesting may be optionally provided.
 *
 * @template T The object type to transform.
 *
 * @example
 * type User = {
 *   name: string;
 *   profile: {
 *     age: number;
 *     location: string;
 *   };
 * };
 *
 * type PartialUser = DeepPartial<User>;
 * // Equivalent to:
 * // {
 * //   name?: string;
 * //   profile?: {
 * //     age?: number;
 * //     location?: string;
 * //   };
 * // }
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
