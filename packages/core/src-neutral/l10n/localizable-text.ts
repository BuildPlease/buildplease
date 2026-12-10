import type { JSONSerializable } from '@neutral/utils/json-serializable';

export class LocalizableText implements JSONSerializable {
  public readonly values: Readonly<Record<string, string>>;

  constructor(values: Readonly<Record<string, string>>) {
    this.values = Object.freeze({ ...values });
  }

  public getLocalized(lang: string): string | null {
    if (!Object.hasOwn(this.values, lang)) return null;

    return this.values[lang] || null;
  }

  public toJSON(): Readonly<Record<string, string>> {
    return this.values;
  }
}
