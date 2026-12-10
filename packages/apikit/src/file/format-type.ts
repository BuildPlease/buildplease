import mime from 'mime-types';

import { ApiErrorFactory } from '@/error';

/**
 * @description Media type resolved from a MIME string or a file name or extension.
 * @param input - A media type such as `image/png`, or a file name or extension such as `foo.png`, `.png` or `png`.
 * @throws {ApiError} `Format.UNSUPPORTED_FORMAT` if the input does not resolve to a known media type.
 * @example
 * new FormatType('foo.png').value; // "image/png"
 * new FormatType('application/json').extension; // "json"
 */
export class FormatType {
  private readonly mimeType: string;

  constructor(input: string) {
    // MARK: - “type/subtype”: validate that it’s known
    if (input.includes('/')) {
      if (!mime.extension(input)) {
        throw ApiErrorFactory.make('Format.UNSUPPORTED_FORMAT');
      }
      this.mimeType = input;
      return;
    }

    // MARK: - Otherwise, treat as filename or extension
    const lookup = mime.lookup(input);
    if (!lookup) {
      throw ApiErrorFactory.make('Format.UNSUPPORTED_FORMAT');
    }
    this.mimeType = lookup;
  }

  /**
   * The validated media-type string (e.g. "image/png").
   */
  get value(): string {
    return this.mimeType;
  }

  /**
   * The canonical file extension for this media type (e.g. "png" for "image/png").
   *
   * @throws {Error}
   *   ApiErrorFactory.make('Format.UNSUPPORTED_FORMAT') if no extension is found.
   *
   * @example
   * const fmt = new FormatType('image/gif');
   * console.log(fmt.extension); // "gif"
   */
  get extension(): string {
    const ext = mime.extension(this.mimeType);
    if (!ext) {
      throw ApiErrorFactory.make('Format.UNSUPPORTED_FORMAT');
    }
    return ext;
  }

  /**
   * Compares this FormatType with another by their media-type strings.
   *
   * @param {FormatType} other
   *   Another FormatType to compare against.
   *
   * @returns {boolean}
   *   True if both instances resolve to the same media-type; false otherwise.
   *
   * @example
   * const f1 = new FormatType('jpg');
   * const f2 = new FormatType('image/jpeg');
   * console.log(f1.equals(f2)); // true
   *
   * @example
   * const f3 = new FormatType('text/html');
   * console.log(f2.equals(f3)); // false
   */
  equals(other: FormatType): boolean {
    return this.mimeType === other.value;
  }
}
