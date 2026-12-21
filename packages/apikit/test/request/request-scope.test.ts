import { makeRequestScopeDataFixture } from '@src-testing/request/request-scope-data';
import { describe, expect, it } from 'vitest';

import { RequestScope } from '@/request/request-scope';

describe('RequestScope', () => {
  const sut = RequestScope;

  it('given two requests at once, when the first reads its scope after the second, then each reads its own metadata', async () => {
    const secondRead = Promise.withResolvers<void>();
    const readFirst = async (): Promise<string> => {
      await secondRead.promise;
      return sut.requestId;
    };
    const readSecond = async (): Promise<string> => {
      const requestId = sut.requestId;
      secondRead.resolve();
      return requestId;
    };

    const requestIds = await Promise.all([
      sut.run(makeRequestScopeDataFixture({ requestId: 'request-1' }), readFirst),
      sut.run(makeRequestScopeDataFixture({ requestId: 'request-2' }), readSecond),
    ]);

    expect(requestIds).toEqual(['request-1', 'request-2']);
  });

  it('when metadata is read outside a request, then it fails', () => {
    expect(() => sut.metadata).toThrow();
  });
});
