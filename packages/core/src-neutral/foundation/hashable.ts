import type { Identity } from '@neutral/foundation/identity';

export interface Hashable {
  hash(): Identity;
}
