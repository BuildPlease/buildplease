import { ignoreErrorAsync, isDefined, isDefinedAndNotNull, isNotNull, optional } from '@neutral/utils/optional-utils';
import { describe, expect, it, vi } from 'vitest';

describe('Optional', () => {
  it('given a present value, when it is mapped, then it holds the mapped value', () => {
    const sut = optional('value');

    const result = sut.map((value) => value.toUpperCase());

    expect(result.orThrow()).toBe('VALUE');
  });

  it('given a missing value, when a default is requested, then it returns the default', () => {
    const sut = optional<string>(null);

    const result = sut.orDefault('fallback');

    expect(result).toBe('fallback');
  });

  it('given a present value, when the presence callbacks run, then only the present callback is called', () => {
    const presentSpy = vi.fn();
    const absentSpy = vi.fn();
    const sut = optional('value');

    sut.ifPresent(presentSpy).ifAbsent(absentSpy);

    expect(presentSpy).toHaveBeenCalledWith('value');
    expect(absentSpy).not.toHaveBeenCalled();
  });

  it.each([
    ['a value', true, 'value'],
    ['null', false, null],
    ['undefined', false, undefined],
  ])('given %s, when it is checked for a defined non-null value, then it returns %s', (_name, expected, value) => {
    const result = isDefinedAndNotNull(value);

    expect(result).toBe(expected);
  });

  it.each<[string, string, (value: unknown) => boolean, unknown]>([
    ['isNotNull', 'undefined', isNotNull, undefined],
    ['isDefined', 'null', isDefined, null],
  ])('when %s checks %s, then it returns true', (_name, _valueName, guard, value) => {
    const result = guard(value);

    expect(result).toBe(true);
  });
});

describe('ignoreErrorAsync', () => {
  it('given a failing operation, when its error is ignored, then the handler gets the original failure', async () => {
    const failure = new Error('Operation failed');
    const onErrorSpy = vi.fn();

    await ignoreErrorAsync(() => Promise.reject(failure), onErrorSpy);

    expect(onErrorSpy).toHaveBeenCalledWith(failure);
  });
});
