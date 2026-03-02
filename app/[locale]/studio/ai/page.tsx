import {AiWorkbench} from '@/components/dashboard/ai-workbench';
import {requireRole} from '@/lib/db/auth';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default async function AiStudioPage({params}: Props) {
  await requireRole(params.locale, ['admin', 'moderator']);

  return <AiWorkbench locale={params.locale} />;
}
