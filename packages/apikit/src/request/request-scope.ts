import { AsyncLocalStorage } from 'node:async_hooks';

import type { RequestMetadata } from './request-metadata';

export interface RequestScopeData {
  metadata: RequestMetadata;
}

const storage = new AsyncLocalStorage<RequestScopeData>();

export const RequestScope = {
  run<T>(data: RequestScopeData, callback: () => T): T {
    return storage.run(data, callback);
  },

  findMetadata(): RequestMetadata | undefined {
    return storage.getStore()?.metadata;
  },

  get metadata(): RequestMetadata {
    const metadata = this.findMetadata();

    if (!metadata) {
      const message = 'Attempted to access `metadata` outside of request lifecycle.';
      throw new Error(`[RequestScope] ${message}`);
    }

    return metadata;
  },

  get requestId(): string {
    return this.metadata.requestId;
  },

  get locale(): string {
    return this.metadata.locale;
  },
};
