export interface CountryConfig {
  name: string;
  dialCode: string;
  currency: string;
  locale: string;
  flag: string;
}

export const COUNTRIES: CountryConfig[] = [
  { name: 'Indonesia', dialCode: '+62', currency: 'IDR', locale: 'id-ID', flag: '🇮🇩' },
  { name: 'Malaysia', dialCode: '+60', currency: 'MYR', locale: 'ms-MY', flag: '🇲🇾' },
  { name: 'Singapore', dialCode: '+65', currency: 'SGD', locale: 'en-SG', flag: '🇸🇬' },
  { name: 'Thailand', dialCode: '+66', currency: 'THB', locale: 'th-TH', flag: '🇹🇭' },
  { name: 'Philippines', dialCode: '+63', currency: 'PHP', locale: 'en-PH', flag: '🇵🇭' },
  { name: 'Vietnam', dialCode: '+84', currency: 'VND', locale: 'vi-VN', flag: '🇻🇳' },
  { name: 'Japan', dialCode: '+81', currency: 'JPY', locale: 'ja-JP', flag: '🇯🇵' },
  { name: 'South Korea', dialCode: '+82', currency: 'KRW', locale: 'ko-KR', flag: '🇰🇷' },
  { name: 'United States', dialCode: '+1', currency: 'USD', locale: 'en-US', flag: '🇺🇸' },
  { name: 'United Kingdom', dialCode: '+44', currency: 'GBP', locale: 'en-GB', flag: '🇬🇧' },
  { name: 'Australia', dialCode: '+61', currency: 'AUD', locale: 'en-AU', flag: '🇦🇺' },
];

export const getCountryConfig = (name?: string) => {
  return COUNTRIES.find(c => c.name === name) || COUNTRIES[0];
};
