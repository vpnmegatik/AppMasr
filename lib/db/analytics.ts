import {createSupabaseServerClient} from '@/lib/supabase/server';

export async function logAnalyticsEvent(eventName: string, payload: Record<string, unknown> = {}) {
  const supabase = await createSupabaseServerClient();
  const {
    data: {user}
  } = await supabase.auth.getUser();

  await supabase.from('analytics').insert({
    event_name: eventName,
    user_id: user?.id ?? null,
    payload
  });
}
