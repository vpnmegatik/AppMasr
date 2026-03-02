import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {DownloadButton} from '@/components/apps/download-button';
import {AdBanner} from '@/components/ads/ad-banner';
import {getAppBySlug} from '@/lib/db/apps';

type Props = {
  params: {locale: 'ar-EG' | 'en'; slug: string};
};

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const app = await getAppBySlug(params.slug, params.locale);
  if (!app) {
    return {};
  }

  return {
    title: `${app.name} | AppMasr`,
    description: app.shortDescription,
    openGraph: {
      title: `${app.name} | AppMasr`,
      description: app.shortDescription,
      locale: params.locale === 'ar-EG' ? 'ar_EG' : 'en_US',
      type: 'article'
    }
  };
}

export default async function AppDetailsPage({params}: Props) {
  const app = await getAppBySlug(params.slug, params.locale);

  if (!app) {
    notFound();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <article className="space-y-6">
        <header className="card space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-black text-dark">{app.name}</h1>
            {app.isPremium ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                {params.locale === 'ar-EG' ? 'بريميوم' : 'Premium'}
              </span>
            ) : null}
          </div>

          <p className="text-slate-600">{app.shortDescription}</p>

          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            <span>
              {params.locale === 'ar-EG' ? 'الإصدار' : 'Version'}: {app.version}
            </span>
            <span>{params.locale === 'ar-EG' ? 'قانوني ومفتوح المصدر' : 'Open-source and legal'}</span>
          </div>

          <DownloadButton appId={app.id} locale={params.locale} />
        </header>

        <section className="card">
          <h2 className="mb-3 text-xl font-bold text-dark">{params.locale === 'ar-EG' ? 'الوصف الكامل' : 'Full Description'}</h2>
          <p className="whitespace-pre-line text-slate-700">{app.fullDescription}</p>
        </section>
      </article>

      <div className="space-y-4">
        <AdBanner placement="sidebar" locale={params.locale} />
      </div>
    </div>
  );
}
