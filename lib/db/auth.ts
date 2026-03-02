import {cache} from 'react';
import {redirect} from 'next/navigation';
import {createSupabaseServerClient} from '@/lib/supabase/server';

export type AppRole = 'admin' | 'moderator' | 'member' | 'visitor';

export type AuthContext = {
  userId: string | null;
  email: string | null;
  fullName: string | null;
  locale: 'ar-EG' | 'en';
  role: AppRole;
};

export const getAuthContext = cache(async (): Promise<AuthContext> => {
  const supabase = await createSupabaseServerClient();
  const {
    data: {user}
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      userId: null,
      email: null,
      fullName: null,
      locale: 'ar-EG',
      role: 'visitor'
    };
  }

  const {data: profile, error} = await supabase
    .from('users')
    .select('id, full_name, email, locale, role_id')
    .eq('id', user.id)
    .maybeSingle();

  if (error || !profile) {
    return {
      userId: user.id,
      email: user.email ?? null,
      fullName: user.user_metadata?.full_name ?? null,
      locale: 'ar-EG',
      role: 'member'
    };
  }

  const {data: role} = await supabase.from('roles').select('code').eq('id', profile.role_id).maybeSingle();

  return {
    userId: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    locale: profile.locale,
    role: (role?.code ?? 'member') as AppRole
  };
});

export async function requireAuth(locale: string) {
  const context = await getAuthContext();

  if (!context.userId) {
    redirect(`/${locale}/login`);
  }

  return context;
}

export async function requireRole(locale: string, allowedRoles: AppRole[]) {
  const context = await requireAuth(locale);

  if (!allowedRoles.includes(context.role)) {
    redirect(`/${locale}/studio`);
  }

  return context;
}

export function hasElevatedRole(role: AppRole) {
  return role === 'admin' || role === 'moderator';
}
