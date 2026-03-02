import {createSupabaseServerClient} from '@/lib/supabase/server';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';

export async function getActiveSubscription(userId: string) {
  const supabase = await createSupabaseServerClient();

  const {data, error} = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .gt('current_period_end', new Date().toISOString())
    .order('current_period_end', {ascending: false})
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function upsertSubscriptionFromStripe(input: {
  userId: string;
  tier: 'basic' | 'pro' | 'enterprise';
  status: 'active' | 'canceled' | 'past_due' | 'incomplete';
  providerSubscriptionId: string;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
}) {
  const admin = createSupabaseAdminClient();

  const {error} = await admin.from('subscriptions').upsert(
    {
      user_id: input.userId,
      tier: input.tier,
      status: input.status,
      provider: 'stripe',
      provider_subscription_id: input.providerSubscriptionId,
      current_period_start: input.currentPeriodStart ?? null,
      current_period_end: input.currentPeriodEnd ?? null
    },
    {
      onConflict: 'provider_subscription_id'
    }
  );

  if (error) {
    throw error;
  }
}
