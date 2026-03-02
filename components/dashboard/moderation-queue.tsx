'use client';

import {useState} from 'react';

type PendingItem = {
  id: string;
  slug: string;
  name_ar?: string;
  name_en?: string;
  title_ar?: string;
  title_en?: string;
  created_at: string;
};

export function ModerationQueue({
  locale,
  apps,
  tutorials
}: {
  locale: 'ar-EG' | 'en';
  apps: PendingItem[];
  tutorials: PendingItem[];
}) {
  const [appItems, setAppItems] = useState(apps);
  const [tutorialItems, setTutorialItems] = useState(tutorials);

  async function moderate(type: 'apps' | 'tutorials', id: string, status: 'approved' | 'rejected') {
    const response = await fetch(`/api/moderation/${type}/${id}`, {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({status})
    });

    if (!response.ok) {
      alert(locale === 'ar-EG' ? 'فشل تحديث الحالة.' : 'Failed to update status.');
      return;
    }

    if (type === 'apps') {
      setAppItems((prev) => prev.filter((item) => item.id !== id));
    } else {
      setTutorialItems((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-8">
      <section className="card space-y-4">
        <h2 className="text-xl font-bold text-dark">{locale === 'ar-EG' ? 'طلبات التطبيقات' : 'App Submissions'}</h2>
        <div className="space-y-3">
          {appItems.length === 0 ? <p className="text-sm text-slate-600">{locale === 'ar-EG' ? 'لا يوجد.' : 'No pending items.'}</p> : null}
          {appItems.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
              <div>
                <p className="font-semibold text-dark">{locale === 'ar-EG' ? item.name_ar : item.name_en}</p>
                <p className="text-xs text-slate-500">/{item.slug}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-primary" onClick={() => moderate('apps', item.id, 'approved')}>
                  {locale === 'ar-EG' ? 'قبول' : 'Approve'}
                </button>
                <button className="btn-secondary" onClick={() => moderate('apps', item.id, 'rejected')}>
                  {locale === 'ar-EG' ? 'رفض' : 'Reject'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="text-xl font-bold text-dark">{locale === 'ar-EG' ? 'طلبات الشروحات' : 'Tutorial Submissions'}</h2>
        <div className="space-y-3">
          {tutorialItems.length === 0 ? <p className="text-sm text-slate-600">{locale === 'ar-EG' ? 'لا يوجد.' : 'No pending items.'}</p> : null}
          {tutorialItems.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
              <div>
                <p className="font-semibold text-dark">{locale === 'ar-EG' ? item.title_ar : item.title_en}</p>
                <p className="text-xs text-slate-500">/{item.slug}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-primary" onClick={() => moderate('tutorials', item.id, 'approved')}>
                  {locale === 'ar-EG' ? 'قبول' : 'Approve'}
                </button>
                <button className="btn-secondary" onClick={() => moderate('tutorials', item.id, 'rejected')}>
                  {locale === 'ar-EG' ? 'رفض' : 'Reject'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
