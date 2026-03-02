import {Link} from '@/i18n/navigation';
import {requireAuth} from '@/lib/db/auth';
import {getMemberMetrics} from '@/lib/db/dashboard';
import {StatCard} from '@/components/dashboard/stat-card';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default async function StudioPage({params}: Props) {
  const context = await requireAuth(params.locale);
  const metrics = await getMemberMetrics(context.userId!);
  const isAr = params.locale === 'ar-EG';

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-black text-dark">AppMasr Studio</h1>
        <p className="text-slate-600">
          {isAr ? 'لوحة إدارة المحتوى والتحميلات والاشتراكات.' : 'Your control center for content, downloads, and subscriptions.'}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label={isAr ? 'إجمالي تحميلاتك' : 'Your total downloads'} value={metrics.downloadsCount} tone="primary" />
        <StatCard
          label={isAr ? 'حالة الاشتراك' : 'Subscription status'}
          value={metrics.subscription?.status ?? (isAr ? 'غير مشترك' : 'Not subscribed')}
          tone="accent"
        />
        <StatCard label={isAr ? 'الباقة' : 'Current tier'} value={metrics.subscription?.tier ?? '-'} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link href="/studio/submit-app" locale={params.locale} className="card hover:border-primary">
          <h2 className="text-lg font-bold text-dark">{isAr ? 'إضافة أداة' : 'Submit App'}</h2>
          <p className="text-sm text-slate-600">{isAr ? 'أضف أداة مفتوحة المصدر للمراجعة.' : 'Submit an open-source tool for moderation.'}</p>
        </Link>

        <Link href="/pricing" locale={params.locale} className="card hover:border-primary">
          <h2 className="text-lg font-bold text-dark">{isAr ? 'ترقية الاشتراك' : 'Upgrade Plan'}</h2>
          <p className="text-sm text-slate-600">{isAr ? 'افتح كل التحميلات والمحتوى البريميوم.' : 'Unlock unlimited downloads and premium content.'}</p>
        </Link>

        {(context.role === 'admin' || context.role === 'moderator') && (
          <Link href="/studio/moderator" locale={params.locale} className="card hover:border-primary">
            <h2 className="text-lg font-bold text-dark">{isAr ? 'لوحة المراجعة' : 'Moderation Panel'}</h2>
            <p className="text-sm text-slate-600">{isAr ? 'راجع واعتمد المحتوى.' : 'Review and approve pending submissions.'}</p>
          </Link>
        )}

        {context.role === 'admin' && (
          <Link href="/studio/admin" locale={params.locale} className="card hover:border-primary">
            <h2 className="text-lg font-bold text-dark">{isAr ? 'لوحة الأدمن' : 'Admin Panel'}</h2>
            <p className="text-sm text-slate-600">{isAr ? 'إدارة المستخدمين والأرباح والإعلانات.' : 'Manage users, earnings, and ads.'}</p>
          </Link>
        )}

        {(context.role === 'admin' || context.role === 'moderator') && (
          <Link href="/studio/ai" locale={params.locale} className="card hover:border-primary">
            <h2 className="text-lg font-bold text-dark">{isAr ? 'مختبر AI' : 'AI Automation'}</h2>
            <p className="text-sm text-slate-600">{isAr ? 'توليد محتوى ووصف وSEO تلقائياً.' : 'Generate content, descriptions and SEO metadata.'}</p>
          </Link>
        )}
      </div>
    </section>
  );
}
