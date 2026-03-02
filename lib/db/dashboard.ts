import {SUBSCRIPTION_TIERS} from '@/lib/constants';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';
import {createSupabaseServerClient} from '@/lib/supabase/server';

function tierPrice(tier: 'basic' | 'pro' | 'enterprise') {
  const found = SUBSCRIPTION_TIERS.find((item) => item.key === tier);
  return found?.monthlyPrice ?? 0;
}

export async function getAdminMetrics() {
  const admin = createSupabaseAdminClient();

  const [
    {count: usersCount},
    {count: appsCount},
    {count: pendingAppsCount},
    {count: tutorialsCount},
    {count: pendingTutorialsCount},
    {data: activeSubscriptions}
  ] = await Promise.all([
    admin.from('users').select('id', {count: 'exact', head: true}),
    admin.from('apps').select('id', {count: 'exact', head: true}),
    admin.from('apps').select('id', {count: 'exact', head: true}).eq('moderation_status', 'pending'),
    admin.from('tutorials').select('id', {count: 'exact', head: true}),
    admin.from('tutorials').select('id', {count: 'exact', head: true}).eq('moderation_status', 'pending'),
    admin.from('subscriptions').select('tier').eq('status', 'active')
  ]);

  const monthlyRevenue = (activeSubscriptions ?? []).reduce(
    (total, subscription) => total + tierPrice(subscription.tier),
    0
  );

  return {
    usersCount: usersCount ?? 0,
    appsCount: appsCount ?? 0,
    pendingAppsCount: pendingAppsCount ?? 0,
    tutorialsCount: tutorialsCount ?? 0,
    pendingTutorialsCount: pendingTutorialsCount ?? 0,
    monthlyRevenue,
    activeSubscriptionsCount: activeSubscriptions?.length ?? 0
  };
}

export async function getModeratorMetrics() {
  const admin = createSupabaseAdminClient();

  const [{count: pendingAppsCount}, {count: pendingTutorialsCount}, {count: reportsCount}] = await Promise.all([
    admin.from('apps').select('id', {count: 'exact', head: true}).eq('moderation_status', 'pending'),
    admin.from('tutorials').select('id', {count: 'exact', head: true}).eq('moderation_status', 'pending'),
    admin.from('analytics').select('id', {count: 'exact', head: true}).eq('event_name', 'report_submitted')
  ]);

  return {
    pendingAppsCount: pendingAppsCount ?? 0,
    pendingTutorialsCount: pendingTutorialsCount ?? 0,
    reportsCount: reportsCount ?? 0
  };
}

export async function getMemberMetrics(userId: string) {
  const supabase = await createSupabaseServerClient();

  const [
    {count: downloadsCount},
    {data: subscription}
  ] = await Promise.all([
    supabase.from('downloads').select('id', {count: 'exact', head: true}).eq('user_id', userId),
    supabase
      .from('subscriptions')
      .select('tier, status, current_period_end')
      .eq('user_id', userId)
      .order('created_at', {ascending: false})
      .limit(1)
      .maybeSingle()
  ]);

  return {
    downloadsCount: downloadsCount ?? 0,
    subscription
  };
}
