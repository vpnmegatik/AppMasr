'use client';

import {useState} from 'react';

type Report = {
  id: string;
  payload: Record<string, unknown>;
  created_at: string;
};

export function ReportQueue({locale, reports}: {locale: 'ar-EG' | 'en'; reports: Report[]}) {
  const [items, setItems] = useState(reports);

  async function resolve(id: string) {
    const response = await fetch(`/api/moderation/reports/${id}/resolve`, {
      method: 'POST'
    });

    if (!response.ok) {
      alert(locale === 'ar-EG' ? 'فشل تحديث البلاغ.' : 'Failed to update report.');
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <section className="card space-y-4">
      <h2 className="text-xl font-bold text-dark">{locale === 'ar-EG' ? 'إدارة البلاغات' : 'Report Management'}</h2>

      {items.length === 0 ? <p className="text-sm text-slate-600">{locale === 'ar-EG' ? 'لا توجد بلاغات مفتوحة.' : 'No open reports.'}</p> : null}

      <div className="space-y-3">
        {items.map((report) => (
          <article key={report.id} className="rounded-xl border border-slate-200 p-3">
            <pre className="overflow-auto text-xs text-slate-600">{JSON.stringify(report.payload, null, 2)}</pre>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">{new Date(report.created_at).toLocaleString()}</span>
              <button type="button" className="btn-primary" onClick={() => resolve(report.id)}>
                {locale === 'ar-EG' ? 'تم الحل' : 'Resolve'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
