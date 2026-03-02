import {SUBSCRIPTION_TIERS} from '@/lib/constants';
import {CheckoutButton} from '@/components/dashboard/checkout-button';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default function PricingPage({params}: Props) {
  const isAr = params.locale === 'ar-EG';

  return (
    <section className="space-y-8">
      <header className="space-y-3 text-center">
        <h1 className="text-3xl font-black text-dark">{isAr ? 'خطط الاشتراك' : 'Subscription Plans'}</h1>
        <p className="text-slate-600">
          {isAr
            ? 'بعد أول تحميل مجاني للزائر، الاشتراك يفتح كل التحميلات والمحتوى البريميوم.'
            : 'After one free guest download, subscriptions unlock unlimited downloads and premium content.'}
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        {SUBSCRIPTION_TIERS.map((tier) => (
          <article key={tier.key} className="card flex flex-col gap-4">
            <div>
              <h2 className="text-xl font-bold text-dark">{isAr ? tier.nameAr : tier.nameEn}</h2>
              <p className="mt-2 text-3xl font-black text-primary">${tier.monthlyPrice}/mo</p>
            </div>

            <ul className="space-y-2 text-sm text-slate-600">
              {(isAr ? tier.featuresAr : tier.featuresEn).map((feature) => (
                <li key={feature}>• {feature}</li>
              ))}
            </ul>

            <div className="mt-auto">
              <CheckoutButton tier={tier.key} locale={params.locale} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
