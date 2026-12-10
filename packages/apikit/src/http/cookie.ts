import { type SerializeOptions, fastifyCookie } from '@fastify/cookie';

export type CookieOptions = SerializeOptions;

export class Cookie {
  private readonly _name: string;
  private readonly _value: string;
  private readonly _options: CookieOptions;

  public constructor(name: string, value: string, options: CookieOptions = {}) {
    this._name = name;
    this._value = value;
    this._options = { ...options };
  }

  public get name(): string {
    return this._name;
  }

  public get value(): string {
    return this._value;
  }

  public get options(): Readonly<CookieOptions> {
    return { ...this._options };
  }

  public serialize(): string {
    return fastifyCookie.serialize(this._name, this._value, this._options);
  }

  public toString(): string {
    return this.serialize();
  }
}
