import {createSupabaseAdminClient} from '@/lib/supabase/admin';

type RoleRecord = {
  id: string;
  name_ar: string;
  name_en: string;
  code: 'admin' | 'moderator' | 'member';
};

type UserRecord = {
  id: string;
  full_name: string | null;
  email: string;
  locale: 'ar-EG' | 'en';
  created_at: string;
  role_id: string;
};

export async function listUsersForAdmin(): Promise<Array<UserRecord & {role?: RoleRecord}>> {
  const admin = createSupabaseAdminClient();

  const {data: users, error} = await admin
    .from('users')
    .select('id, full_name, email, locale, created_at, role_id')
    .order('created_at', {ascending: false})
    .limit(100);

  if (error) throw error;

  const typedUsers = (users ?? []) as UserRecord[];
  const roleIds = [...new Set(typedUsers.map((user: UserRecord) => user.role_id))];
  let roles: RoleRecord[] = [];
  if (roleIds.length > 0) {
    const {data: fetchedRoles, error: rolesError} = await admin
      .from('roles')
      .select('id, name_ar, name_en, code')
      .in('id', roleIds);

    if (rolesError) throw rolesError;
    roles = (fetchedRoles ?? []) as RoleRecord[];
  }
  const roleMap = new Map(roles.map((role: RoleRecord) => [role.id, role]));

  return typedUsers.map((user: UserRecord) => ({
    ...user,
    role: roleMap.get(user.role_id)
  }));
}
