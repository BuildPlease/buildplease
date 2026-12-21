import { MultipartErrorFactory } from '@src-internal/multipart/multipart-error-factory';

/**
 * @description Text fields of a multipart body by name. A missing field is `undefined`.
 */
export class MultipartFields {
  public constructor(private readonly values: ReadonlyMap<string, string>) {}

  public string(name: string): string | undefined {
    return this.values.get(name);
  }

  /**
   * @throws ApiError `Validation.INVALID_PROPERTIES` when the value is not a finite number.
   */
  public number(name: string): number | undefined {
    const value = this.values.get(name);
    if (value === undefined) return undefined;

    const number = Number(value);
    if (value.trim() === '' || !Number.isFinite(number)) {
      throw MultipartErrorFactory.make(name, 'Expected a number.');
    }

    return number;
  }

  /**
   * @throws ApiError `Validation.INVALID_PROPERTIES` when the value is neither `true` nor `false`.
   */
  public boolean(name: string): boolean | undefined {
    const value = this.values.get(name);

    switch (value) {
      case undefined:
        return undefined;
      case 'true':
        return true;
      case 'false':
        return false;
      default:
        throw MultipartErrorFactory.make(name, 'Expected true or false.');
    }
  }

  /**
   * @throws ApiError `Validation.INVALID_PROPERTIES` when the value is not JSON.
   */
  public json(name: string): unknown {
    const value = this.values.get(name);
    if (value === undefined) return undefined;

    try {
      return JSON.parse(value);
    } catch {
      throw MultipartErrorFactory.make(name, 'Expected JSON.');
    }
  }
}
