import type {Metadata} from 'next';
import {APP_NAME} from '@/lib/constants';
import {getPublicEnv} from '@/lib/utils/env';

export function getBaseMetadata(locale: 'ar-EG' | 'en'): Metadata {
  const isArabic = locale === 'ar-EG';
  const {appUrl} = getPublicEnv();

  return {
    metadataBase: new URL(appUrl),
    title: isArabic ? 'AppMasr | سوفت الموبايل بالعربي' : 'AppMasr | Mobile Software Hub',
    description: isArabic
      ? 'منصة عربية لإدارة وتحميل أدوات أندرويد، شروحات الصيانة، وأدلة التفليش بشكل آمن وقانوني.'
      : 'Arabic-first platform for Android tools, repair tutorials and flashing guides with subscription monetization.',
    alternates: {
      canonical: `/${locale}`,
      languages: {
        'ar-EG': '/ar-EG',
        en: '/en'
      }
    },
    openGraph: {
      title: isArabic ? 'AppMasr | سوفت الموبايل بالعربي' : 'AppMasr | Mobile Software Hub',
      description: isArabic
        ? 'اكتشف أدوات الموبايل والشروحات التقنية للمحترفين بالعربي.'
        : 'Discover open-source mobile software and Arabic technical tutorials.',
      locale: isArabic ? 'ar_EG' : 'en_US',
      siteName: APP_NAME,
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title: isArabic ? 'AppMasr | سوفت الموبايل بالعربي' : 'AppMasr | Mobile Software Hub',
      description: isArabic
        ? 'سوفت الموبايل بالعربي - أدوات، شروحات، وتحميلات آمنة.'
        : 'Arabic-first SaaS for mobile software and tutorials.'
    }
  };
}

export function getDirectionalClasses(locale: 'ar-EG' | 'en') {
  return {
    lang: locale,
    dir: locale === 'ar-EG' ? 'rtl' : 'ltr'
  };
}
