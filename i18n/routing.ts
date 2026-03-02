import {defineRouting} from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['ar-EG', 'en'],
  defaultLocale: 'ar-EG',
  localePrefix: 'always'
});

export type AppLocale = (typeof routing.locales)[number];

const localeSet = new Set<AppLocale>(routing.locales);

export function isSupportedLocale(locale: string): locale is AppLocale {
  return localeSet.has(locale as AppLocale);
}

export function normalizeLocale(locale?: string | null): AppLocale {
  if (!locale) {
    return routing.defaultLocale;
  }

  if (isSupportedLocale(locale)) {
    return locale;
  }

  const lower = locale.toLowerCase();
  if (lower.startsWith('ar')) {
    return 'ar-EG';
  }
  if (lower.startsWith('en')) {
    return 'en';
  }

  return routing.defaultLocale;
}
