import {createSupabaseAdminClient} from '@/lib/supabase/admin';

const HOURLY_DOWNLOAD_LIMIT = 10;

type Actor =
  | {
      userId: string;
      guestIdentifier?: undefined;
    }
  | {
      userId?: undefined;
      guestIdentifier: string;
    };

export type DownloadDecision = {
  allowed: boolean;
  messageAr: string;
  messageEn: string;
  fileUrl?: string;
};

export async function processDownloadRequest(input: {
  appId: string;
  actor: Actor;
  ipHash: string;
}) {
  const admin = createSupabaseAdminClient();

  const {data: app, error: appError} = await admin
    .from('apps')
    .select('id, file_url, is_premium, moderation_status, published_at')
    .eq('id', input.appId)
    .maybeSingle();

  if (appError) throw appError;

  if (!app || app.moderation_status !== 'approved' || !app.published_at) {
    return {
      allowed: false,
      messageAr: 'هذا التطبيق غير متاح حالياً.',
      messageEn: 'This app is currently unavailable.'
    } satisfies DownloadDecision;
  }

  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  let hourlyCount = 0;
  if (input.actor.userId) {
    const {count, error} = await admin
      .from('downloads')
      .select('id', {count: 'exact', head: true})
      .eq('user_id', input.actor.userId)
      .gte('created_at', oneHourAgo);

    if (error) throw error;
    hourlyCount = count ?? 0;
  } else {
    const {count, error} = await admin
      .from('downloads')
      .select('id', {count: 'exact', head: true})
      .or(`guest_identifier.eq.${input.actor.guestIdentifier},ip_hash.eq.${input.ipHash}`)
      .gte('created_at', oneHourAgo);

    if (error) throw error;
    hourlyCount = count ?? 0;
  }

  if (hourlyCount >= HOURLY_DOWNLOAD_LIMIT) {
    return {
      allowed: false,
      messageAr: 'تم تجاوز الحد المسموح للتنزيلات في الساعة. حاول لاحقاً.',
      messageEn: 'Hourly download limit reached. Please try again later.'
    } satisfies DownloadDecision;
  }

  if (input.actor.userId) {
    const now = new Date().toISOString();
    const {data: subscription, error: subscriptionError} = await admin
      .from('subscriptions')
      .select('id')
      .eq('user_id', input.actor.userId)
      .eq('status', 'active')
      .gt('current_period_end', now)
      .limit(1)
      .maybeSingle();

    if (subscriptionError) throw subscriptionError;

    if (!subscription) {
      return {
        allowed: false,
        messageAr: 'يلزم اشتراك نشط للتنزيل. قم بالترقية للمتابعة.',
        messageEn: 'An active subscription is required for downloads.'
      } satisfies DownloadDecision;
    }
  } else {
    const {count: guestAllTimeCount, error: guestError} = await admin
      .from('downloads')
      .select('id', {count: 'exact', head: true})
      .or(`guest_identifier.eq.${input.actor.guestIdentifier},ip_hash.eq.${input.ipHash}`);

    if (guestError) throw guestError;

    if ((guestAllTimeCount ?? 0) >= 1) {
      return {
        allowed: false,
        messageAr: 'التحميل المجاني متاح مرة واحدة فقط للزائر. اشترك للمتابعة.',
        messageEn: 'Guests get one free download only. Subscribe to continue.'
      } satisfies DownloadDecision;
    }

    if (app.is_premium) {
      return {
        allowed: false,
        messageAr: 'هذا المحتوى بريميوم ويتطلب اشتراك.',
        messageEn: 'This premium content requires a subscription.'
      } satisfies DownloadDecision;
    }
  }

  const {error: insertDownloadError} = await admin.from('downloads').insert({
    app_id: input.appId,
    user_id: input.actor.userId ?? null,
    guest_identifier: input.actor.guestIdentifier ?? null,
    ip_hash: input.ipHash
  });

  if (insertDownloadError) throw insertDownloadError;

  const {error: analyticsError} = await admin.from('analytics').insert({
    event_name: 'download_completed',
    user_id: input.actor.userId ?? null,
    payload: {
      app_id: input.appId,
      is_guest: !input.actor.userId,
      ip_hash: input.ipHash
    }
  });

  if (analyticsError) {
    // Download remains valid even if analytics fails.
    console.error('analytics_error', analyticsError.message);
  }

  return {
    allowed: true,
    messageAr: 'تم تجهيز رابط التحميل.',
    messageEn: 'Download link is ready.',
    fileUrl: app.file_url
  } satisfies DownloadDecision;
}
