import {createSupabaseAdminClient} from '@/lib/supabase/admin';

export async function listUsersForAdmin() {
  const admin = createSupabaseAdminClient();

  const {data: users, error} = await admin
    .from('users')
    .select('id, full_name, email, locale, created_at, role_id')
    .order('created_at', {ascending: false})
    .limit(100);

  if (error) throw error;

  const roleIds = [...new Set((users ?? []).map((user) => user.role_id))];
  let roles: {id: string; name_ar: string; name_en: string; code: 'admin' | 'moderator' | 'member'}[] = [];
  if (roleIds.length > 0) {
    const {data: fetchedRoles, error: rolesError} = await admin
      .from('roles')
      .select('id, name_ar, name_en, code')
      .in('id', roleIds);

    if (rolesError) throw rolesError;
    roles = fetchedRoles ?? [];
  }
  const roleMap = new Map(roles.map((role) => [role.id, role]));

  return (users ?? []).map((user) => ({
    ...user,
    role: roleMap.get(user.role_id)
  }));
}
