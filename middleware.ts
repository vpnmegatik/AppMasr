import type {NextRequest} from 'next/server';
import createMiddleware from 'next-intl/middleware';
import {routing} from '@/i18n/routing';
import {updateSupabaseSession} from '@/lib/supabase/middleware';

const handleI18nRouting = createMiddleware(routing);

export default async function middleware(request: NextRequest) {
  const response = handleI18nRouting(request);
  return updateSupabaseSession(request, response);
}

export const config = {
  matcher: ['/((?!api|auth|_next|_vercel|.*\\..*).*)']
};
