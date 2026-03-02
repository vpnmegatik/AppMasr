import type {MetadataRoute} from 'next';
import {getPublicEnv} from '@/lib/utils/env';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const {appUrl} = getPublicEnv();

  const baseEntries: MetadataRoute.Sitemap = ['ar-EG', 'en'].flatMap((locale) => [
    {
      url: `${appUrl}/${locale}`,
      lastModified: new Date(),
      alternates: {
        languages: {
          'ar-EG': `${appUrl}/ar-EG`,
          en: `${appUrl}/en`
        }
      }
    },
    {
      url: `${appUrl}/${locale}/apps`,
      lastModified: new Date()
    },
    {
      url: `${appUrl}/${locale}/tutorials`,
      lastModified: new Date()
    },
    {
      url: `${appUrl}/${locale}/pricing`,
      lastModified: new Date()
    }
  ]);

  try {
    const admin = createSupabaseAdminClient();

    const [{data: apps}, {data: tutorials}] = await Promise.all([
      admin.from('apps').select('slug').eq('moderation_status', 'approved').not('published_at', 'is', null),
      admin.from('tutorials').select('slug').eq('moderation_status', 'approved').not('published_at', 'is', null)
    ]);

    const dynamicEntries: MetadataRoute.Sitemap = [];

    for (const locale of ['ar-EG', 'en'] as const) {
      for (const app of apps ?? []) {
        dynamicEntries.push({
          url: `${appUrl}/${locale}/apps/${app.slug}`,
          lastModified: new Date()
        });
      }

      for (const tutorial of tutorials ?? []) {
        dynamicEntries.push({
          url: `${appUrl}/${locale}/tutorials/${tutorial.slug}`,
          lastModified: new Date()
        });
      }
    }

    return [...baseEntries, ...dynamicEntries];
  } catch {
    return baseEntries;
  }
}
