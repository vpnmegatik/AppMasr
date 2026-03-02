import {Link} from '@/i18n/navigation';

export function SiteFooter({locale}: {locale: 'ar-EG' | 'en'}) {
  const isAr = locale === 'ar-EG';

  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="container-app flex flex-col gap-4 py-8 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold text-dark">AppMasr</p>
          <p>{isAr ? 'سوفت الموبايل بالعربي' : 'Mobile software in Arabic'}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link href="/legal" locale={locale} className="hover:text-primary">
            {isAr ? 'القواعد القانونية' : 'Legal Rules'}
          </Link>
          <Link href="/pricing" locale={locale} className="hover:text-primary">
            {isAr ? 'الباقات' : 'Plans'}
          </Link>
          <span>© {new Date().getFullYear()} AppMasr</span>
        </div>
      </div>
    </footer>
  );
}
