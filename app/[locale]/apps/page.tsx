import {AppCard} from '@/components/apps/app-card';
import {listApprovedApps} from '@/lib/db/apps';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default async function AppsPage({params}: Props) {
  const apps = await listApprovedApps(params.locale);

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-black text-dark">{params.locale === 'ar-EG' ? 'مكتبة الأدوات' : 'Tool Library'}</h1>
        <p className="text-slate-600">
          {params.locale === 'ar-EG'
            ? 'كل التطبيقات المعروضة مفتوحة المصدر وقانونية، مناسبة للصيانة والتفليش.'
            : 'All listed applications are legal open-source tools for repair and flashing workflows.'}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {apps.map((app) => (
          <AppCard key={app.id} locale={params.locale} app={app} />
        ))}
      </div>
    </section>
  );
}
