import {createSupabaseAdminClient} from '@/lib/supabase/admin';

type ReportRecord = {
  id: string;
  payload: Record<string, unknown>;
  created_at: string;
};

type RawReportRecord = {
  id: string;
  payload: unknown;
  created_at: string;
};

export async function listOpenReports(limit = 50) {
  const admin = createSupabaseAdminClient();

  const {data, error} = await admin
    .from('analytics')
    .select('id, payload, created_at')
    .eq('event_name', 'report_submitted')
    .order('created_at', {ascending: false})
    .limit(limit);

  if (error) throw error;

  const records = (data ?? []) as RawReportRecord[];

  return records.reduce((acc: ReportRecord[], report: RawReportRecord) => {
    const payload =
      report.payload && typeof report.payload === 'object' && !Array.isArray(report.payload)
        ? (report.payload as Record<string, unknown>)
        : {};
    const status = typeof payload.status === 'string' ? payload.status : undefined;

    if (status !== 'resolved') {
      acc.push({
        id: report.id,
        payload,
        created_at: report.created_at
      });
    }

    return acc;
  }, [] as ReportRecord[]);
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

  const payloadValue = (current as {payload: unknown}).payload;
  const currentPayload =
    payloadValue && typeof payloadValue === 'object' && !Array.isArray(payloadValue)
      ? (payloadValue as Record<string, unknown>)
      : {};

  const payload = {
    ...currentPayload,
    status: 'resolved',
    resolved_at: new Date().toISOString()
  };

  const {error: updateError} = await admin.from('analytics').update({payload}).eq('id', reportId);

  if (updateError) throw updateError;
}
