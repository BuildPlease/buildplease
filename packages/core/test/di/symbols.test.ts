import { defineSymbols, Symbols } from '@neutral/di';
import { describe, expect, it } from 'vitest';

describe('Symbols', () => {
  it('given an extended tree, when the extension changes, then the tree keeps its copy and the parent stays unchanged', () => {
    const service = Symbol.for('test.symbols.app.service');
    const extension = { DI: { TestApp: { Service: service } } };
    const sut = Symbols.extend(extension);

    extension.DI.TestApp.Service = Symbol.for('test.symbols.app.replacement');

    expect(sut.DI.TestApp.Service).toBe(service);
    expect('TestApp' in Symbols.DI).toBe(false);
  });

  it('when it is extended with a compatible branch, then the branches are merged', () => {
    const custom = Symbol.for('test.symbols.formatter.custom');

    const result = Symbols.extend({ DI: { Formatter: { Custom: custom } } });

    expect(result.DI.Formatter.DateTime).toBe(Symbols.DI.Formatter.DateTime);
    expect(result.DI.Formatter.Unit).toBe(Symbols.DI.Formatter.Unit);
    expect(result.DI.Formatter.Custom).toBe(custom);
  });

  it('given the same symbol at the same path, when it is extended, then it keeps that symbol', () => {
    const extension = { DI: { Logging: { Logger: Symbols.DI.Logging.Logger } } };

    const result = Symbols.extend(extension);

    expect(result.DI.Logging.Logger).toBe(Symbols.DI.Logging.Logger);
  });

  it('given a different symbol at the same path, when it is extended, then it throws', () => {
    const extension = { DI: { Formatter: { DateTime: Symbol.for('test.symbols.formatter.date-time') } } };

    expect(() => Symbols.extend(extension)).toThrow();
  });

  it('when a tree is defined, then every branch is frozen', () => {
    const result = defineSymbols({ DI: { Formatter: { DateTime: Symbol.for('test.symbols.frozen') } } });

    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.DI)).toBe(true);
    expect(Object.isFrozen(result.DI.Formatter)).toBe(true);
  });
});
