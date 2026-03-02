import {Link} from '@/i18n/navigation';
import type {LocalizedTutorial} from '@/lib/db/tutorials';

export function TutorialCard({locale, tutorial}: {locale: 'ar-EG' | 'en'; tutorial: LocalizedTutorial}) {
  return (
    <article className="card flex h-full flex-col gap-3">
      <h3 className="text-lg font-bold text-dark">{tutorial.title}</h3>
      <p className="text-sm text-slate-600">{tutorial.excerpt}</p>

      <div className="mt-auto flex items-center justify-between pt-2">
        {tutorial.isPremium ? (
          <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">
            {locale === 'ar-EG' ? 'محتوى بريميوم' : 'Premium'}
          </span>
        ) : (
          <span className="rounded-full bg-sky-100 px-2 py-1 text-xs font-semibold text-sky-700">
            {locale === 'ar-EG' ? 'محتوى مفتوح' : 'Open'}
          </span>
        )}

        <Link href={`/tutorials/${tutorial.slug}`} locale={locale} className="text-sm font-semibold text-primary hover:underline">
          {locale === 'ar-EG' ? 'اقرأ الآن' : 'Read now'}
        </Link>
      </div>
    </article>
  );
}
