import {createSupabaseServerClient} from '@/lib/supabase/server';

export type Category = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  created_at: string;
};

export async function listCategories(): Promise<Category[]> {
  const supabase = await createSupabaseServerClient();

  const {data, error} = await supabase.from('categories').select('*').order('name_ar', {ascending: true});

  if (error) throw error;
  return (data ?? []) as Category[];
}
