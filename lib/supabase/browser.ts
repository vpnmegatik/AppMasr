'use client';

import {createBrowserClient} from '@supabase/ssr';
import {getRequiredSupabasePublicEnv} from '@/lib/utils/env';

export function createSupabaseBrowserClient() {
  const {supabaseUrl, supabaseAnonKey} = getRequiredSupabasePublicEnv();
  return createBrowserClient(supabaseUrl, supabaseAnonKey) as any;
}
