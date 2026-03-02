import {createSupabaseServerClient} from '@/lib/supabase/server';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';

export type AdRecord = {
  id: string;
  title: string;
  placement: 'home_top' | 'sidebar' | 'content_inline';
  image_url: string;
  target_url: string;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export async function listActiveAds(placement: 'home_top' | 'sidebar' | 'content_inline'): Promise<AdRecord[]> {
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
  const ads = (data ?? []) as AdRecord[];
  return ads.filter((ad: AdRecord) => {
    const startsAt = ad.starts_at ? new Date(ad.starts_at).getTime() : null;
    const endsAt = ad.ends_at ? new Date(ad.ends_at).getTime() : null;
    const startsOk = startsAt === null || startsAt <= now;
    const endsOk = endsAt === null || endsAt >= now;
    return startsOk && endsOk;
  });
}

export async function listAdsForAdmin(): Promise<AdRecord[]> {
  const admin = createSupabaseAdminClient();
  const {data, error} = await admin.from('ads').select('*').order('created_at', {ascending: false}).limit(100);

  if (error) {
    throw error;
  }

  return (data ?? []) as AdRecord[];
}

export async function toggleAdStatus(adId: string) {
  const admin = createSupabaseAdminClient();

  const {data: current, error: fetchError} = await admin
    .from('ads')
    .select('id, is_active')
    .eq('id', adId)
    .maybeSingle();
  if (fetchError) throw fetchError;
  if (!current) return;

  const ad = current as {id: string; is_active: boolean};
  const {error: updateError} = await admin.from('ads').update({is_active: !ad.is_active}).eq('id', ad.id);
  if (updateError) throw updateError;
}
