declare global {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface Array<T> {
    /**
     * Checks if the array is empty or undefined or null.
     * @returns `true` if the array is empty, undefined, or null; otherwise `false`.
     */
    isEmpty(): boolean;
  }
}

Object.defineProperty(Array.prototype, 'isEmpty', {
  configurable: true,
  enumerable: false,
  writable: true,
  value: function (this: readonly unknown[] | null | undefined): boolean {
    return this == null || this.length === 0;
  },
});

export {};
