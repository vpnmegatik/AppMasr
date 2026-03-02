import {cookies} from 'next/headers';
import {createServerClient} from '@supabase/ssr';
import type {Database} from '@/lib/types/supabase';
import {getPublicEnv} from '@/lib/utils/env';

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const {supabaseUrl, supabaseAnonKey} = getPublicEnv();

  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({name, value, options}) => cookieStore.set(name, value, options));
        } catch {
          // Ignore write attempts from server components.
        }
      }
    }
  });
}
