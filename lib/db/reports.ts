import {createSupabaseAdminClient} from '@/lib/supabase/admin';

export async function listOpenReports(limit = 50) {
  const admin = createSupabaseAdminClient();

  const {data, error} = await admin
    .from('analytics')
    .select('id, payload, created_at')
    .eq('event_name', 'report_submitted')
    .order('created_at', {ascending: false})
    .limit(limit);

  if (error) throw error;

  return (data ?? []).filter((report) => {
    const payload = report.payload as {status?: string};
    return payload?.status !== 'resolved';
  });
}

export async function resolveReport(reportId: string) {
  const admin = createSupabaseAdminClient();

  const {data: current, error: fetchError} = await admin
    .from('analytics')
    .select('payload')
    .eq('id', reportId)
    .eq('event_name', 'report_submitted')
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (!current) return;

  const payload = {
    ...(current.payload as Record<string, unknown>),
    status: 'resolved',
    resolved_at: new Date().toISOString()
  };

  const {error: updateError} = await admin.from('analytics').update({payload}).eq('id', reportId);

  if (updateError) throw updateError;
}
