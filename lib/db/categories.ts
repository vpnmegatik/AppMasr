import {createSupabaseServerClient} from '@/lib/supabase/server';

export async function listCategories() {
  const supabase = await createSupabaseServerClient();

  const {data, error} = await supabase.from('categories').select('*').order('name_ar', {ascending: true});

  if (error) throw error;
  return data ?? [];
}
