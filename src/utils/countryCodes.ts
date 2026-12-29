export interface CountryDialCode {
  code: string;
  dial: string;
  name: string;
  flag: string;
}

export const COUNTRY_DIAL_CODES: CountryDialCode[] = [
  { code: 'NG', dial: '+234', name: 'Nigeria', flag: 'NG' },
  { code: 'GH', dial: '+233', name: 'Ghana', flag: 'GH' },
  { code: 'ZA', dial: '+27', name: 'South Africa', flag: 'ZA' },
  { code: 'KE', dial: '+254', name: 'Kenya', flag: 'KE' },
  { code: 'CM', dial: '+237', name: 'Cameroon', flag: 'CM' },
  { code: 'EG', dial: '+20', name: 'Egypt', flag: 'EG' },
  { code: 'GB', dial: '+44', name: 'United Kingdom', flag: 'GB' },
  { code: 'US', dial: '+1', name: 'United States', flag: 'US' },
  { code: 'CA', dial: '+1', name: 'Canada', flag: 'CA' },
  { code: 'AE', dial: '+971', name: 'United Arab Emirates', flag: 'AE' },
  { code: 'DE', dial: '+49', name: 'Germany', flag: 'DE' },
  { code: 'FR', dial: '+33', name: 'France', flag: 'FR' },
  { code: 'CN', dial: '+86', name: 'China', flag: 'CN' },
  { code: 'IN', dial: '+91', name: 'India', flag: 'IN' }
];

export const getDialCodeForCountry = (countryName: string): string => {
  const match = COUNTRY_DIAL_CODES.find(
    (c) => c.name.toLowerCase() === countryName.trim().toLowerCase()
  );
  return match ? match.dial : '+234';
};

export const combinePhoneWithCountryCode = (dialCode: string, localNumber: string): string => {
  const cleanedDial = dialCode.startsWith('+') ? dialCode : `+${dialCode.replace(/\D/g, '')}`;
  const digits = localNumber.replace(/\D/g, '');
  if (!digits) return '';
  // Strip leading 0 for Nigerian and standard international local formats (e.g. +234 + 0803... -> +234803...)
  const trimmedLocal = digits.startsWith('0') ? digits.slice(1) : digits;
  return `${cleanedDial}${trimmedLocal}`;
};
