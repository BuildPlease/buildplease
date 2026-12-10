import { capitalized } from '@neutral/utils/string-utils';

declare global {
  interface String {
    capitalized(): string;
  }
}

Object.defineProperty(String.prototype, 'capitalized', {
  configurable: true,
  enumerable: false,
  writable: true,
  value: function (this: string): string {
    return capitalized(String(this));
  },
});

export {};
