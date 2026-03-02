import {createServerClient} from '@supabase/ssr';
import type {CookieOptions} from '@supabase/ssr';
import type {NextRequest, NextResponse} from 'next/server';
import {getPublicEnv} from '@/lib/utils/env';

type SupabaseCookie = {
  name: string;
  value: string;
  options: CookieOptions;
};

export async function updateSupabaseSession(request: NextRequest, response: NextResponse): Promise<NextResponse> {
  const {supabaseUrl, supabaseAnonKey} = getPublicEnv();
  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: SupabaseCookie[]) {
        cookiesToSet.forEach(({name, value}) => request.cookies.set(name, value));
        cookiesToSet.forEach(({name, value, options}) => response.cookies.set(name, value, options));
      }
    }
  });

  await supabase.auth.getUser();
  return response;
}
