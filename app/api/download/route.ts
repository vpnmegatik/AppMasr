import {cookies} from 'next/headers';
import {NextRequest, NextResponse} from 'next/server';
import {z} from 'zod';
import {createSupabaseServerClient} from '@/lib/supabase/server';
import {processDownloadRequest} from '@/lib/db/downloads';
import {createGuestIdentifier, getClientIp, hashValue} from '@/lib/utils/security';

const bodySchema = z.object({
  appId: z.string().uuid()
});

function isEnglish(cookiesStore: Awaited<ReturnType<typeof cookies>>) {
  const locale = cookiesStore.get('NEXT_LOCALE')?.value;
  return locale === 'en';
}

export async function POST(request: NextRequest) {
  try {
    const body = bodySchema.parse(await request.json());
    const cookieStore = await cookies();
    const supabase = await createSupabaseServerClient();

    const {
      data: {user}
    } = await supabase.auth.getUser();

    const localeEn = isEnglish(cookieStore);

    let guestIdentifier = cookieStore.get('appmasr_guest_id')?.value;
    let shouldSetGuestCookie = false;

    if (!user && !guestIdentifier) {
      guestIdentifier = createGuestIdentifier();
      shouldSetGuestCookie = true;
    }

    if (!user && !guestIdentifier) {
      return NextResponse.json(
        {
          message: localeEn ? 'Guest session failed. Please retry.' : 'تعذر إنشاء جلسة الزائر. حاول مرة أخرى.'
        },
        {status: 500}
      );
    }

    const decision = await processDownloadRequest({
      appId: body.appId,
      actor: user ? {userId: user.id} : {guestIdentifier: guestIdentifier!},
      ipHash: hashValue(getClientIp(request))
    });

    const message = localeEn ? decision.messageEn : decision.messageAr;

    if (!decision.allowed || !decision.fileUrl) {
      return NextResponse.json({message}, {status: 403});
    }

    const response = NextResponse.json({
      message,
      downloadUrl: decision.fileUrl
    });

    if (shouldSetGuestCookie && guestIdentifier) {
      response.cookies.set('appmasr_guest_id', guestIdentifier, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 365,
        path: '/'
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      {
        message: 'Invalid request payload.'
      },
      {status: 400}
    );
  }
}
