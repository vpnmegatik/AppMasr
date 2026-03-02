import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {getRequiredSupabasePublicEnv, getServerEnv} from '@/lib/utils/env';

let adminClient: any = null;

export function createSupabaseAdminClient() {
  if (adminClient) {
    return adminClient;
  }

  const {supabaseUrl} = getRequiredSupabasePublicEnv();
  const {supabaseServiceRoleKey} = getServerEnv();

  if (!supabaseUrl) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is required for admin operations.');
  }

  if (!supabaseServiceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for admin operations.');
  }

  adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }) as any;

  return adminClient;
}
