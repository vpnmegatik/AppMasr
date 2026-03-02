'use client';

import {createBrowserClient} from '@supabase/ssr';
import type {Database} from '@/lib/types/supabase';
import {getPublicEnv} from '@/lib/utils/env';

const {supabaseUrl, supabaseAnonKey} = getPublicEnv();

export function createSupabaseBrowserClient() {
  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
}
