import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Cairo, IBM_Plex_Sans_Arabic} from 'next/font/google';
import {NextIntlClientProvider} from 'next-intl';
import {getMessages, unstable_setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {SiteHeader} from '@/components/layout/site-header';
import {SiteFooter} from '@/components/layout/site-footer';
import {getDirectionalClasses, getBaseMetadata} from '@/lib/utils/seo';
import {getAuthContext} from '@/lib/db/auth';
import '@/app/globals.css';

type Props = {
  children: React.ReactNode;
  params: {locale: string};
};

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
  display: 'swap'
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  variable: '--font-plex-arabic',
  weight: ['400', '500', '600', '700'],
  display: 'swap'
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({params}: Omit<Props, 'children'>): Promise<Metadata> {
  if (!routing.locales.includes(params.locale as 'ar-EG' | 'en')) {
    return {};
  }

  return getBaseMetadata(params.locale as 'ar-EG' | 'en');
}

export default async function LocaleLayout({children, params}: Props) {
  const locale = params.locale as 'ar-EG' | 'en';

  if (!routing.locales.includes(locale)) {
    notFound();
  }

  unstable_setRequestLocale(locale);

  const messages = await getMessages();
  const context = await getAuthContext();
  const direction = getDirectionalClasses(locale);

  return (
    <html lang={direction.lang} dir={direction.dir} className={`${cairo.variable} ${plexArabic.variable}`}>
      <body className="bg-slate-50 font-[var(--font-cairo)] text-dark antialiased">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <SiteHeader locale={locale} role={context.role} />
          <main className="container-app py-8">{children}</main>
          <SiteFooter locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
