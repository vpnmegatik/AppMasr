import {LoginForm} from '@/components/ui/login-form';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default function LoginPage({params}: Props) {
  return <LoginForm locale={params.locale} />;
}
