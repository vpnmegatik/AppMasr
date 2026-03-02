type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default function LegalPage({params}: Props) {
  const isAr = params.locale === 'ar-EG';

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-black text-dark">{isAr ? 'القواعد القانونية' : 'Legal Rules'}</h1>

      <article className="card space-y-3 text-slate-700">
        <p>{isAr ? 'AppMasr يسمح فقط بالمحتوى القانوني والمفتوح المصدر.' : 'AppMasr allows only legal and open-source content.'}</p>
        <ul className="space-y-2">
          <li>• {isAr ? 'أدوات مفتوحة المصدر' : 'Open-source applications only'}</li>
          <li>• {isAr ? 'أدوات يرسلها المطورون' : 'Developer-submitted tools'}</li>
          <li>• {isAr ? 'شروحات تعليمية' : 'Educational tutorials'}</li>
          <li>• {isAr ? 'ممنوع المحتوى المقرصن تماماً' : 'Pirated content is strictly prohibited'}</li>
        </ul>
      </article>
    </section>
  );
}
