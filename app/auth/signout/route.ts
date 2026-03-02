import {NextResponse} from 'next/server';
import {createSupabaseServerClient} from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  const url = new URL(request.url);
  const referer = request.headers.get('referer');
  let locale = 'ar-EG';

  if (referer) {
    const refererUrl = new URL(referer);
    const segment = refererUrl.pathname.split('/').filter(Boolean)[0];
    if (segment === 'en' || segment === 'ar-EG') {
      locale = segment;
    }
  }

  return NextResponse.redirect(new URL(`/${locale}`, url.origin));
}
