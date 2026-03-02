import {cookies} from 'next/headers';
import {createServerClient} from '@supabase/ssr';
import type {CookieOptions} from '@supabase/ssr';
import {getRequiredSupabasePublicEnv} from '@/lib/utils/env';

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const {supabaseUrl, supabaseAnonKey} = getRequiredSupabasePublicEnv();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: {name: string; value: string; options: CookieOptions}[]) {
        try {
          cookiesToSet.forEach(({name, value, options}) => cookieStore.set(name, value, options));
        } catch {
          // Ignore write attempts from server components.
        }
      }
    }
  }) as any;
}
