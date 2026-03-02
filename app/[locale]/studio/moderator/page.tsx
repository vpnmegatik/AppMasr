import {StatCard} from '@/components/dashboard/stat-card';
import {ModerationQueue} from '@/components/dashboard/moderation-queue';
import {ReportQueue} from '@/components/dashboard/report-queue';
import {requireRole} from '@/lib/db/auth';
import {getModeratorMetrics} from '@/lib/db/dashboard';
import {listPendingApps} from '@/lib/db/apps';
import {listPendingTutorials} from '@/lib/db/tutorials';
import {listOpenReports} from '@/lib/db/reports';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default async function ModeratorPanelPage({params}: Props) {
  await requireRole(params.locale, ['admin', 'moderator']);
  const [metrics, pendingApps, pendingTutorials, reports] = await Promise.all([
    getModeratorMetrics(),
    listPendingApps(),
    listPendingTutorials(),
    listOpenReports()
  ]);

  const isAr = params.locale === 'ar-EG';

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-black text-dark">{isAr ? 'لوحة المشرف' : 'Moderator Panel'}</h1>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label={isAr ? 'طلبات التطبيقات' : 'Pending apps'} value={metrics.pendingAppsCount} tone="primary" />
        <StatCard label={isAr ? 'طلبات الشروحات' : 'Pending tutorials'} value={metrics.pendingTutorialsCount} />
        <StatCard label={isAr ? 'تقارير المستخدمين' : 'Reports'} value={metrics.reportsCount} tone="accent" />
      </div>

      <ModerationQueue locale={params.locale} apps={pendingApps} tutorials={pendingTutorials} />
      <ReportQueue locale={params.locale} reports={reports} />
    </section>
  );
}
