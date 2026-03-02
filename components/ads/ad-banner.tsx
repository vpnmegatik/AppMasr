import {listActiveAds} from '@/lib/db/ads';

export async function AdBanner({
  placement,
  locale
}: {
  placement: 'home_top' | 'sidebar' | 'content_inline';
  locale: 'ar-EG' | 'en';
}) {
  const ads = await listActiveAds(placement);

  if (!ads.length) {
    return null;
  }

  const ad = ads[0];

  return (
    <aside className="card border-amber-200 bg-amber-50">
      <p className="mb-2 text-xs font-semibold uppercase text-amber-700">{locale === 'ar-EG' ? 'إعلان' : 'Sponsored'}</p>
      <a
        href={ad.target_url}
        target="_blank"
        rel="noreferrer"
        className="block rounded-xl border border-amber-200 bg-white p-3 transition hover:border-amber-300"
      >
        <p className="text-sm font-semibold text-dark">{ad.title}</p>
      </a>
    </aside>
  );
}
