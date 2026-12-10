import { ignoreErrorAsync, isDefined, isDefinedAndNotNull, isNotNull, optional } from '@neutral/utils/optional-utils';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';

describe('Optional', () => {
  it('maps present values', () => {
    expect(
      optional('value')
        .map((value) => value.toUpperCase())
        .orThrow(),
    ).toBe('VALUE');
  });

  it('uses defaults for missing values', () => {
    expect(optional<string>(null).orDefault('fallback')).toBe('fallback');
  });

  it('runs presence callbacks explicitly', () => {
    const present = vi.fn();
    const absent = vi.fn();

    optional('value').ifPresent(present).ifAbsent(absent);

    expect(present).toHaveBeenCalledWith('value');
    expect(absent).not.toHaveBeenCalled();
  });

  it('detects defined non-null values', () => {
    expect(isDefinedAndNotNull('value')).toBe(true);
    expect(isDefinedAndNotNull(null)).toBe(false);
    expect(isDefinedAndNotNull(undefined)).toBe(false);
  });

  it('narrows away only the checked value', () => {
    const value = undefined as string | null | undefined;

    expect(isNotNull(value)).toBe(true);
    expect(isDefined(null)).toBe(true);

    if (isNotNull(value)) expectTypeOf(value).toEqualTypeOf<string | undefined>();
    if (isDefined(value)) expectTypeOf(value).toEqualTypeOf<string | null>();
  });
});

describe('ignoreErrorAsync', () => {
  it('passes the original failure to the error handler', async () => {
    const failure = new Error('Operation failed');
    const onError = vi.fn();

    await ignoreErrorAsync(() => Promise.reject(failure), onError);

    expect(onError).toHaveBeenCalledWith(failure);
  });
});
