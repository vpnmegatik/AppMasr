'use client';

import {useState} from 'react';
import {createSupabaseBrowserClient} from '@/lib/supabase/browser';

export function RegisterForm({locale}: {locale: 'ar-EG' | 'en'}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setFeedback('');

    try {
      const supabase = createSupabaseBrowserClient();
      const {error} = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            locale
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/${locale}/studio`
        }
      });

      if (error) {
        setFeedback(locale === 'ar-EG' ? 'تعذر إنشاء الحساب.' : 'Failed to create account.');
        return;
      }

      setFeedback(
        locale === 'ar-EG'
          ? 'تم إنشاء الحساب. تحقق من بريدك لتأكيد البريد الإلكتروني.'
          : 'Account created. Check your inbox to confirm your email.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-2xl font-black text-dark">{locale === 'ar-EG' ? 'إنشاء حساب' : 'Create account'}</h1>

      <label className="space-y-1 text-sm">
        <span>{locale === 'ar-EG' ? 'الاسم الكامل' : 'Full name'}</span>
        <input
          type="text"
          required
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
        />
      </label>

      <label className="space-y-1 text-sm">
        <span>{locale === 'ar-EG' ? 'البريد الإلكتروني' : 'Email'}</span>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
        />
      </label>

      <label className="space-y-1 text-sm">
        <span>{locale === 'ar-EG' ? 'كلمة المرور' : 'Password'}</span>
        <input
          type="password"
          minLength={8}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
        />
      </label>

      <button className="btn-primary" disabled={loading}>
        {loading ? (locale === 'ar-EG' ? 'جارٍ الإنشاء...' : 'Creating...') : locale === 'ar-EG' ? 'إنشاء الحساب' : 'Sign up'}
      </button>

      {feedback ? <p className="text-sm text-slate-700">{feedback}</p> : null}
    </form>
  );
}
