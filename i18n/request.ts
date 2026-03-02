import {getRequestConfig} from 'next-intl/server';
import type {AbstractIntlMessages} from 'next-intl';
import {normalizeLocale, routing, type AppLocale} from './routing';

type Messages = AbstractIntlMessages;

const messageLoaders = {
  'ar-EG': async () => (await import('../messages/ar-EG.json')).default as Messages,
  en: async () => (await import('../messages/en.json')).default as Messages
} satisfies Record<AppLocale, () => Promise<Messages>>;

for (const locale of routing.locales) {
  if (!messageLoaders[locale]) {
    throw new Error(`Missing message loader for locale: ${locale}`);
  }
}

export default getRequestConfig(async ({requestLocale}) => {
  const locale = normalizeLocale(await requestLocale);
  const fallbackLocale = routing.defaultLocale;

  try {
    return {
      locale,
      messages: await messageLoaders[locale]()
    };
  } catch (error) {
    console.error('i18n_message_load_failed', {
      locale,
      fallbackLocale,
      error: error instanceof Error ? error.message : String(error)
    });

    return {
      locale: fallbackLocale,
      messages: await messageLoaders[fallbackLocale]()
    };
  }
});
