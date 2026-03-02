import {StatCard} from '@/components/dashboard/stat-card';
import {ModerationQueue} from '@/components/dashboard/moderation-queue';
import {ReportQueue} from '@/components/dashboard/report-queue';
import {AdControl} from '@/components/dashboard/ad-control';
import {requireRole} from '@/lib/db/auth';
import {getAdminMetrics} from '@/lib/db/dashboard';
import {listUsersForAdmin} from '@/lib/db/users';
import {listPendingApps} from '@/lib/db/apps';
import {listPendingTutorials} from '@/lib/db/tutorials';
import {listAdsForAdmin} from '@/lib/db/ads';
import {listOpenReports} from '@/lib/db/reports';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default async function AdminPanelPage({params}: Props) {
  await requireRole(params.locale, ['admin']);

  const [metrics, users, pendingApps, pendingTutorials, ads, reports] = await Promise.all([
    getAdminMetrics(),
    listUsersForAdmin(),
    listPendingApps(),
    listPendingTutorials(),
    listAdsForAdmin(),
    listOpenReports()
  ]);

  const isAr = params.locale === 'ar-EG';

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-black text-dark">{isAr ? 'لوحة الأدمن' : 'Admin Panel'}</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label={isAr ? 'المستخدمون' : 'Users'} value={metrics.usersCount} tone="primary" />
        <StatCard label={isAr ? 'التطبيقات' : 'Apps'} value={metrics.appsCount} />
        <StatCard label={isAr ? 'طلبات قيد المراجعة' : 'Pending approvals'} value={metrics.pendingAppsCount + metrics.pendingTutorialsCount} tone="accent" />
        <StatCard label={isAr ? 'الإيراد الشهري المتوقع' : 'Estimated monthly revenue'} value={`$${metrics.monthlyRevenue}`} />
      </div>

      <section className="card space-y-4">
        <h2 className="text-xl font-bold text-dark">{isAr ? 'إدارة المستخدمين' : 'User Management'}</h2>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="p-2">{isAr ? 'الاسم' : 'Name'}</th>
                <th className="p-2">Email</th>
                <th className="p-2">{isAr ? 'الدور' : 'Role'}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-slate-100">
                  <td className="p-2">{user.full_name}</td>
                  <td className="p-2">{user.email}</td>
                  <td className="p-2">{params.locale === 'ar-EG' ? user.role?.name_ar : user.role?.name_en}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdControl locale={params.locale} ads={ads} />

      <ModerationQueue locale={params.locale} apps={pendingApps} tutorials={pendingTutorials} />
      <ReportQueue locale={params.locale} reports={reports} />
    </section>
  );
}
