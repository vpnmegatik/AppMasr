import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { getDirectionalClasses, getBaseMetadata } from '@/lib/utils/seo';
import { getAuthContext } from '@/lib/db/auth';
import '@/app/globals.css';

type Props = {
  children: React.ReactNode;
  params: { locale: string };
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = params;
  if (!routing.locales.includes(locale as 'ar-EG' | 'en')) {
    return {};
  }

  return getBaseMetadata(locale as 'ar-EG' | 'en');
}

export default async function LocaleLayout({ children, params }: Props) {
  const locale = params.locale as 'ar-EG' | 'en';

  if (!routing.locales.includes(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();
  const context = await getAuthContext();
  const direction = getDirectionalClasses(locale);

  return (
    <html lang={direction.lang} dir={direction.dir}>
      <body className="bg-slate-50 font-sans text-dark antialiased">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <SiteHeader locale={locale} role={context.role} />
          <main className="container-app py-8">{children}</main>
          <SiteFooter locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
