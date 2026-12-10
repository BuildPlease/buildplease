import {
  type CountryCode,
  type PhoneNumber,
  isSupportedCountry,
  parsePhoneNumberFromString,
} from 'libphonenumber-js/max';

export function findPhoneNumber(phoneNumber: string, defaultCountry?: string): PhoneNumber | undefined {
  const parsed = parsePhoneNumberFromString(phoneNumber, {
    defaultCountry: findCountryCode(defaultCountry),
    extract: false,
  });

  return parsed?.isValid() ? parsed : undefined;
}

function findCountryCode(country: string | undefined): CountryCode | undefined {
  if (country === undefined || !isSupportedCountry(country)) return undefined;

  return country;
}
