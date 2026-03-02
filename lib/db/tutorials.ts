import {createSupabaseServerClient} from '@/lib/supabase/server';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';

export type LocalizedTutorial = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  isPremium: boolean;
  coverImageUrl: string | null;
};

function mapTutorialLocale(
  tutorial: {
    id: string;
    slug: string;
    title_ar: string;
    title_en: string;
    excerpt_ar: string;
    excerpt_en: string;
    body_ar: string;
    body_en: string;
    is_premium: boolean;
    cover_image_url: string | null;
  },
  locale: 'ar-EG' | 'en'
): LocalizedTutorial {
  return {
    id: tutorial.id,
    slug: tutorial.slug,
    title: locale === 'ar-EG' ? tutorial.title_ar : tutorial.title_en,
    excerpt: locale === 'ar-EG' ? tutorial.excerpt_ar : tutorial.excerpt_en,
    body: locale === 'ar-EG' ? tutorial.body_ar : tutorial.body_en,
    isPremium: tutorial.is_premium,
    coverImageUrl: tutorial.cover_image_url
  };
}

export async function listPublishedTutorials(locale: 'ar-EG' | 'en') {
  const supabase = await createSupabaseServerClient();

  const {data, error} = await supabase
    .from('tutorials')
    .select('id, slug, title_ar, title_en, excerpt_ar, excerpt_en, body_ar, body_en, is_premium, cover_image_url')
    .eq('moderation_status', 'approved')
    .not('published_at', 'is', null)
    .order('published_at', {ascending: false});

  if (error) throw error;
  return (data ?? []).map((tutorial) => mapTutorialLocale(tutorial, locale));
}

export async function getTutorialBySlug(slug: string, locale: 'ar-EG' | 'en') {
  const supabase = await createSupabaseServerClient();
  const {data, error} = await supabase
    .from('tutorials')
    .select(
      'id, slug, title_ar, title_en, excerpt_ar, excerpt_en, body_ar, body_en, is_premium, cover_image_url, moderation_status, published_at'
    )
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  if (!data || data.moderation_status !== 'approved' || !data.published_at) return null;

  return mapTutorialLocale(data, locale);
}

export async function listPendingTutorials() {
  const admin = createSupabaseAdminClient();

  const {data, error} = await admin
    .from('tutorials')
    .select('id, slug, title_ar, title_en, created_at')
    .eq('moderation_status', 'pending')
    .order('created_at', {ascending: true});

  if (error) throw error;
  return data ?? [];
}

export async function approveOrRejectTutorial(id: string, status: 'approved' | 'rejected') {
  const admin = createSupabaseAdminClient();

  const {error} = await admin
    .from('tutorials')
    .update({
      moderation_status: status,
      published_at: status === 'approved' ? new Date().toISOString() : null
    })
    .eq('id', id);

  if (error) throw error;
}
