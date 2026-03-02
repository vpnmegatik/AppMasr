import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {AdBanner} from '@/components/ads/ad-banner';
import {getTutorialBySlug} from '@/lib/db/tutorials';
import {getAuthContext} from '@/lib/db/auth';
import {getActiveSubscription} from '@/lib/db/subscriptions';

type Props = {
  params: {locale: 'ar-EG' | 'en'; slug: string};
};

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const tutorial = await getTutorialBySlug(params.slug, params.locale);

  if (!tutorial) {
    return {};
  }

  return {
    title: `${tutorial.title} | AppMasr`,
    description: tutorial.excerpt,
    openGraph: {
      title: `${tutorial.title} | AppMasr`,
      description: tutorial.excerpt,
      locale: params.locale === 'ar-EG' ? 'ar_EG' : 'en_US',
      type: 'article'
    }
  };
}

export default async function TutorialDetailsPage({params}: Props) {
  const [tutorial, context] = await Promise.all([
    getTutorialBySlug(params.slug, params.locale),
    getAuthContext()
  ]);

  if (!tutorial) {
    notFound();
  }

  let hasPremiumAccess = false;
  if (context.userId) {
    const subscription = await getActiveSubscription(context.userId);
    hasPremiumAccess = Boolean(subscription);
  }

  const blocked = tutorial.isPremium && !hasPremiumAccess;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <article className="space-y-6">
        <header className="card space-y-4">
          <h1 className="text-3xl font-black text-dark">{tutorial.title}</h1>
          <p className="text-slate-600">{tutorial.excerpt}</p>

          {tutorial.isPremium ? (
            <span className="inline-flex w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              {params.locale === 'ar-EG' ? 'محتوى بريميوم' : 'Premium Content'}
            </span>
          ) : null}
        </header>

        <section className="card">
          {blocked ? (
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-dark">
                {params.locale === 'ar-EG' ? 'هذا الدليل متاح للمشتركين فقط' : 'This guide is for subscribers only'}
              </h2>
              <p className="text-slate-600">
                {params.locale === 'ar-EG'
                  ? 'قم بالترقية للوصول الكامل إلى شروحات الصيانة المتقدمة.'
                  : 'Upgrade your plan to access advanced repair tutorials.'}
              </p>
            </div>
          ) : (
            <p className="whitespace-pre-line leading-8 text-slate-700">{tutorial.body}</p>
          )}
        </section>
      </article>

      <aside className="space-y-4">
        <AdBanner placement="sidebar" locale={params.locale} />
      </aside>
    </div>
  );
}
