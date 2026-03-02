import {Link} from '@/i18n/navigation';
import {LanguageSwitcher} from '@/components/layout/language-switcher';
import type {AppRole} from '@/lib/db/auth';

type Props = {
  locale: 'ar-EG' | 'en';
  role: AppRole;
};

const labels = {
  'ar-EG': {
    apps: 'الأدوات',
    tutorials: 'الشروحات',
    pricing: 'الاشتراكات',
    studio: 'AppMasr Studio',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    legal: 'القواعد القانونية'
  },
  en: {
    apps: 'Apps',
    tutorials: 'Tutorials',
    pricing: 'Pricing',
    studio: 'AppMasr Studio',
    login: 'Login',
    register: 'Register',
    legal: 'Legal'
  }
} as const;

export function SiteHeader({locale, role}: Props) {
  const t = labels[locale];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur">
      <div className="container-app flex h-16 items-center justify-between gap-4">
        <Link href="/" locale={locale} className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-white">A</span>
          <span className="text-sm font-extrabold text-dark">AppMasr</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/apps" locale={locale} className="text-sm font-medium text-slate-700 hover:text-primary">
            {t.apps}
          </Link>
          <Link href="/tutorials" locale={locale} className="text-sm font-medium text-slate-700 hover:text-primary">
            {t.tutorials}
          </Link>
          <Link href="/pricing" locale={locale} className="text-sm font-medium text-slate-700 hover:text-primary">
            {t.pricing}
          </Link>
          <Link href="/legal" locale={locale} className="text-sm font-medium text-slate-700 hover:text-primary">
            {t.legal}
          </Link>
          {role !== 'visitor' ? (
            <Link href="/studio" locale={locale} className="text-sm font-semibold text-primary">
              {t.studio}
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {role === 'visitor' ? (
            <>
              <Link href="/login" locale={locale} className="btn-secondary hidden sm:inline-flex">
                {t.login}
              </Link>
              <Link href="/register" locale={locale} className="btn-primary">
                {t.register}
              </Link>
            </>
          ) : (
            <form action="/auth/signout" method="post">
              <button type="submit" className="btn-secondary">
                {locale === 'ar-EG' ? 'تسجيل خروج' : 'Sign out'}
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
