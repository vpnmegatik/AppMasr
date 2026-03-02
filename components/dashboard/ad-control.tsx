'use client';

import {useState} from 'react';

type Ad = {
  id: string;
  title: string;
  placement: string;
  is_active: boolean;
};

export function AdControl({locale, ads}: {locale: 'ar-EG' | 'en'; ads: Ad[]}) {
  const [items, setItems] = useState(ads);

  async function toggle(id: string) {
    const response = await fetch(`/api/ads/${id}/toggle`, {method: 'POST'});
    if (!response.ok) {
      alert(locale === 'ar-EG' ? 'فشل تحديث الإعلان.' : 'Failed to update ad.');
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          is_active: !item.is_active
        };
      })
    );
  }

  return (
    <section className="card space-y-4">
      <h2 className="text-xl font-bold text-dark">{locale === 'ar-EG' ? 'إدارة الإعلانات' : 'Ad Control'}</h2>
      <div className="overflow-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="p-2">{locale === 'ar-EG' ? 'العنوان' : 'Title'}</th>
              <th className="p-2">{locale === 'ar-EG' ? 'الموضع' : 'Placement'}</th>
              <th className="p-2">{locale === 'ar-EG' ? 'الحالة' : 'Status'}</th>
              <th className="p-2">{locale === 'ar-EG' ? 'تحكم' : 'Action'}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((ad) => (
              <tr key={ad.id} className="border-b border-slate-100">
                <td className="p-2">{ad.title}</td>
                <td className="p-2">{ad.placement}</td>
                <td className="p-2">{ad.is_active ? (locale === 'ar-EG' ? 'نشط' : 'Active') : locale === 'ar-EG' ? 'متوقف' : 'Paused'}</td>
                <td className="p-2">
                  <button type="button" className="btn-secondary" onClick={() => toggle(ad.id)}>
                    {ad.is_active ? (locale === 'ar-EG' ? 'إيقاف' : 'Pause') : locale === 'ar-EG' ? 'تشغيل' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
