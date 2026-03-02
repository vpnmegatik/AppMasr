import {RegisterForm} from '@/components/ui/register-form';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default function RegisterPage({params}: Props) {
  return <RegisterForm locale={params.locale} />;
}
