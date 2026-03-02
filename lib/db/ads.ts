import {createSupabaseServerClient} from '@/lib/supabase/server';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';

export async function listActiveAds(placement: 'home_top' | 'sidebar' | 'content_inline') {
  const supabase = await createSupabaseServerClient();
  const {data, error} = await supabase
    .from('ads')
    .select('*')
    .eq('placement', placement)
    .eq('is_active', true)
    .order('created_at', {ascending: false});

  if (error) {
    throw error;
  }

  const now = Date.now();
  return (data ?? []).filter((ad) => {
    const startsAt = ad.starts_at ? new Date(ad.starts_at).getTime() : null;
    const endsAt = ad.ends_at ? new Date(ad.ends_at).getTime() : null;
    const startsOk = startsAt === null || startsAt <= now;
    const endsOk = endsAt === null || endsAt >= now;
    return startsOk && endsOk;
  });
}

export async function listAdsForAdmin() {
  const admin = createSupabaseAdminClient();
  const {data, error} = await admin.from('ads').select('*').order('created_at', {ascending: false}).limit(100);

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function toggleAdStatus(adId: string) {
  const admin = createSupabaseAdminClient();

  const {data: current, error: fetchError} = await admin.from('ads').select('id, is_active').eq('id', adId).maybeSingle();
  if (fetchError) throw fetchError;
  if (!current) return;

  const {error: updateError} = await admin.from('ads').update({is_active: !current.is_active}).eq('id', adId);
  if (updateError) throw updateError;
}
