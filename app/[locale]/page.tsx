import {HomeHero} from '@/components/home/hero';
import {AppCard} from '@/components/apps/app-card';
import {TutorialCard} from '@/components/tutorials/tutorial-card';
import {AdBanner} from '@/components/ads/ad-banner';
import {listFeaturedApps} from '@/lib/db/apps';
import {listPublishedTutorials} from '@/lib/db/tutorials';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default async function HomePage({params}: Props) {
  const locale = params.locale;

  const [apps, tutorials] = await Promise.all([listFeaturedApps(locale), listPublishedTutorials(locale)]);

  return (
    <div className="space-y-12">
      <HomeHero locale={locale} />

      <AdBanner placement="home_top" locale={locale} />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-dark">{locale === 'ar-EG' ? 'أدوات أندرويد المميزة' : 'Featured Android Tools'}</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {apps.map((app) => (
            <AppCard key={app.id} locale={locale} app={app} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-black text-dark">{locale === 'ar-EG' ? 'أحدث الشروحات' : 'Latest Tutorials'}</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tutorials.slice(0, 6).map((tutorial) => (
            <TutorialCard key={tutorial.id} locale={locale} tutorial={tutorial} />
          ))}
        </div>
      </section>
    </div>
  );
}
