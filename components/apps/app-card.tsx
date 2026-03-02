import {Link} from '@/i18n/navigation';
import type {LocalizedApp} from '@/lib/db/apps';

export function AppCard({locale, app}: {locale: 'ar-EG' | 'en'; app: LocalizedApp}) {
  return (
    <article className="card flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold text-dark">{app.name}</h3>
        {app.isPremium ? (
          <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">
            {locale === 'ar-EG' ? 'بريميوم' : 'Premium'}
          </span>
        ) : (
          <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">
            {locale === 'ar-EG' ? 'مجاني' : 'Free'}
          </span>
        )}
      </div>

      <p className="text-sm text-slate-600">{app.shortDescription}</p>

      <div className="mt-auto flex items-center justify-between text-xs text-slate-500">
        <span>
          {locale === 'ar-EG' ? 'الإصدار' : 'Version'}: {app.version}
        </span>
        <Link href={`/apps/${app.slug}`} locale={locale} className="font-semibold text-primary hover:underline">
          {locale === 'ar-EG' ? 'التفاصيل' : 'Details'}
        </Link>
      </div>
    </article>
  );
}
