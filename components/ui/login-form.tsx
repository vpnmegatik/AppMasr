'use client';

import {useState} from 'react';
import {useRouter} from '@/i18n/navigation';
import {createSupabaseBrowserClient} from '@/lib/supabase/browser';

export function LoginForm({locale}: {locale: 'ar-EG' | 'en'}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const router = useRouter();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setFeedback('');

    try {
      const supabase = createSupabaseBrowserClient();
      const {error} = await supabase.auth.signInWithPassword({email, password});

      if (error) {
        setFeedback(locale === 'ar-EG' ? 'بيانات الدخول غير صحيحة.' : 'Invalid credentials.');
        return;
      }

      router.push('/studio', {locale});
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-2xl font-black text-dark">{locale === 'ar-EG' ? 'تسجيل الدخول' : 'Sign in'}</h1>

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
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
        />
      </label>

      <button className="btn-primary" disabled={loading}>
        {loading ? (locale === 'ar-EG' ? 'جارٍ الدخول...' : 'Signing in...') : locale === 'ar-EG' ? 'دخول' : 'Login'}
      </button>

      {feedback ? <p className="text-sm text-rose-700">{feedback}</p> : null}
    </form>
  );
}
