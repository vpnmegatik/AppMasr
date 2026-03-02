import type {MetadataRoute} from 'next';
import {getPublicEnv} from '@/lib/utils/env';

export default function robots(): MetadataRoute.Robots {
  const {appUrl} = getPublicEnv();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/'
      }
    ],
    sitemap: `${appUrl}/sitemap.xml`
  };
}
