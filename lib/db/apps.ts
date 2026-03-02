import {createSupabaseServerClient} from '@/lib/supabase/server';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';

export type LocalizedApp = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  version: string;
  isPremium: boolean;
  isFeatured: boolean;
  fileUrl: string;
  coverImageUrl: string | null;
  categoryId: string;
};

type AppLocalizedSource = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  short_description_ar: string;
  short_description_en: string;
  full_description_ar: string;
  full_description_en: string;
  version: string;
  is_premium: boolean;
  is_featured: boolean;
  file_url: string;
  cover_image_url: string | null;
  category_id: string;
};

export type PendingApp = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  created_at: string;
};

function mapAppLocale(app: AppLocalizedSource, locale: 'ar-EG' | 'en'): LocalizedApp {
  return {
    id: app.id,
    slug: app.slug,
    name: locale === 'ar-EG' ? app.name_ar : app.name_en,
    shortDescription: locale === 'ar-EG' ? app.short_description_ar : app.short_description_en,
    fullDescription: locale === 'ar-EG' ? app.full_description_ar : app.full_description_en,
    version: app.version,
    isPremium: app.is_premium,
    isFeatured: app.is_featured,
    fileUrl: app.file_url,
    coverImageUrl: app.cover_image_url,
    categoryId: app.category_id
  };
}

export async function listFeaturedApps(locale: 'ar-EG' | 'en'): Promise<LocalizedApp[]> {
  const supabase = await createSupabaseServerClient();
  const {data, error} = await supabase
    .from('apps')
    .select(
      'id, slug, name_ar, name_en, short_description_ar, short_description_en, full_description_ar, full_description_en, version, is_premium, is_featured, file_url, cover_image_url, category_id'
    )
    .eq('moderation_status', 'approved')
    .eq('is_featured', true)
    .not('published_at', 'is', null)
    .order('published_at', {ascending: false})
    .limit(6);

  if (error) throw error;
  const apps = (data ?? []) as AppLocalizedSource[];
  return apps.map((app: AppLocalizedSource) => mapAppLocale(app, locale));
}

export async function listApprovedApps(locale: 'ar-EG' | 'en'): Promise<LocalizedApp[]> {
  const supabase = await createSupabaseServerClient();

  const {data, error} = await supabase
    .from('apps')
    .select(
      'id, slug, name_ar, name_en, short_description_ar, short_description_en, full_description_ar, full_description_en, version, is_premium, is_featured, file_url, cover_image_url, category_id'
    )
    .eq('moderation_status', 'approved')
    .not('published_at', 'is', null)
    .order('published_at', {ascending: false});

  if (error) throw error;

  const apps = (data ?? []) as AppLocalizedSource[];
  return apps.map((app: AppLocalizedSource) => mapAppLocale(app, locale));
}

export async function getAppBySlug(slug: string, locale: 'ar-EG' | 'en') {
  const supabase = await createSupabaseServerClient();

  const {data, error} = await supabase
    .from('apps')
    .select(
      'id, slug, name_ar, name_en, short_description_ar, short_description_en, full_description_ar, full_description_en, version, is_premium, is_featured, file_url, cover_image_url, category_id, moderation_status, published_at'
    )
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  const app = data as (AppLocalizedSource & {moderation_status: 'pending' | 'approved' | 'rejected'; published_at: string | null}) | null;
  if (!app || app.moderation_status !== 'approved' || !app.published_at) return null;

  return mapAppLocale(app, locale);
}

export async function listPendingApps(): Promise<PendingApp[]> {
  const admin = createSupabaseAdminClient();

  const {data, error} = await admin
    .from('apps')
    .select('id, slug, name_ar, name_en, created_at')
    .eq('moderation_status', 'pending')
    .order('created_at', {ascending: true});

  if (error) throw error;
  return (data ?? []) as PendingApp[];
}

export async function approveOrRejectApp(id: string, status: 'approved' | 'rejected') {
  const admin = createSupabaseAdminClient();

  const {error} = await admin
    .from('apps')
    .update({
      moderation_status: status,
      published_at: status === 'approved' ? new Date().toISOString() : null
    })
    .eq('id', id);

  if (error) throw error;
}

export async function createAppSubmission(input: {
  slug: string;
  nameAr: string;
  nameEn: string;
  shortDescriptionAr: string;
  shortDescriptionEn: string;
  fullDescriptionAr: string;
  fullDescriptionEn: string;
  categoryId: string;
  version: string;
  sourceLicense: string;
  fileUrl: string;
  coverImageUrl?: string;
  authorId: string;
}) {
  const supabase = await createSupabaseServerClient();

  const {error} = await supabase.from('apps').insert({
    slug: input.slug,
    name_ar: input.nameAr,
    name_en: input.nameEn,
    short_description_ar: input.shortDescriptionAr,
    short_description_en: input.shortDescriptionEn,
    full_description_ar: input.fullDescriptionAr,
    full_description_en: input.fullDescriptionEn,
    category_id: input.categoryId,
    version: input.version,
    source_license: input.sourceLicense,
    is_open_source: true,
    is_premium: false,
    moderation_status: 'pending',
    file_url: input.fileUrl,
    cover_image_url: input.coverImageUrl ?? null,
    author_id: input.authorId
  });

  if (error) throw error;
}
