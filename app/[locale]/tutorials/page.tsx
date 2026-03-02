import {TutorialCard} from '@/components/tutorials/tutorial-card';
import {listPublishedTutorials} from '@/lib/db/tutorials';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default async function TutorialsPage({params}: Props) {
  const tutorials = await listPublishedTutorials(params.locale);

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-black text-dark">{params.locale === 'ar-EG' ? 'مركز الشروحات' : 'Tutorial Center'}</h1>
        <p className="text-slate-600">
          {params.locale === 'ar-EG'
            ? 'شروحات صيانة وتفليش موجهة للسوق المصري والمحتوى العربي.'
            : 'Repair and flashing tutorials tailored for Egypt and the Arabic market.'}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tutorials.map((tutorial) => (
          <TutorialCard key={tutorial.id} locale={params.locale} tutorial={tutorial} />
        ))}
      </div>
    </section>
  );
}
