'use client';

import {useState} from 'react';

type Locale = 'ar-EG' | 'en';

export function AiWorkbench({locale}: {locale: Locale}) {
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  async function generateContent() {
    setLoading(true);
    setResult('');

    try {
      const response = await fetch('/api/ai/generate-content', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({topic, contentType: 'tutorial'})
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message);
      }

      setResult(JSON.stringify(data.data, null, 2));
    } catch {
      setResult(locale === 'ar-EG' ? 'فشل التوليد.' : 'Generation failed.');
    } finally {
      setLoading(false);
    }
  }

  async function generateSeo() {
    setLoading(true);

    try {
      const response = await fetch('/api/ai/generate-seo', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({title: topic, summary: topic, locale})
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message);
      }

      setResult(JSON.stringify(data.data, null, 2));
    } catch {
      setResult(locale === 'ar-EG' ? 'فشل توليد SEO.' : 'SEO generation failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card space-y-4">
      <h1 className="text-2xl font-black text-dark">{locale === 'ar-EG' ? 'مختبر الذكاء الاصطناعي' : 'AI Workbench'}</h1>

      <label className="space-y-1 text-sm">
        <span>{locale === 'ar-EG' ? 'الموضوع' : 'Topic'}</span>
        <input
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
          placeholder={locale === 'ar-EG' ? 'مثال: شرح تفليش سامسونج' : 'Example: Samsung flashing guide'}
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={generateContent} disabled={loading || topic.length < 5}>
          {locale === 'ar-EG' ? 'توليد محتوى' : 'Generate content'}
        </button>
        <button type="button" className="btn-secondary" onClick={generateSeo} disabled={loading || topic.length < 5}>
          {locale === 'ar-EG' ? 'توليد SEO' : 'Generate SEO'}
        </button>
      </div>

      <pre className="max-h-[400px] overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-4 text-xs text-emerald-200">{result}</pre>
    </section>
  );
}
