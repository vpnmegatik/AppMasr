import {createClient} from '@supabase/supabase-js';
import type {Database} from '@/lib/types/supabase';
import {getPublicEnv, getServerEnv} from '@/lib/utils/env';

let adminClient: ReturnType<typeof createClient<Database>> | null = null;

export function createSupabaseAdminClient() {
  if (adminClient) {
    return adminClient;
  }

  const {supabaseUrl} = getPublicEnv();
  const {supabaseServiceRoleKey} = getServerEnv();

  if (!supabaseUrl) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is required for admin operations.');
  }

  if (!supabaseServiceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for admin operations.');
  }

  adminClient = createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  return adminClient;
}
