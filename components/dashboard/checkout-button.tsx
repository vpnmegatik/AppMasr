'use client';

import {useState} from 'react';

type Props = {
  tier: 'basic' | 'pro' | 'enterprise';
  locale: 'ar-EG' | 'en';
};

export function CheckoutButton({tier, locale}: Props) {
  const [loading, setLoading] = useState(false);

  async function handleCheckout() {
    setLoading(true);

    try {
      const response = await fetch('/api/billing/create-checkout-session', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({tier, locale})
      });

      const data = (await response.json()) as {checkoutUrl?: string; message?: string};

      if (!response.ok || !data.checkoutUrl) {
        throw new Error(data.message ?? 'Checkout error');
      }

      window.location.href = data.checkoutUrl;
    } catch {
      alert(locale === 'ar-EG' ? 'تعذر فتح بوابة الدفع الآن.' : 'Unable to open checkout right now.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <button type="button" onClick={handleCheckout} disabled={loading} className="btn-primary w-full disabled:opacity-60">
      {loading
        ? locale === 'ar-EG'
          ? 'جارٍ التحويل...'
          : 'Redirecting...'
        : locale === 'ar-EG'
          ? 'اشترك الآن'
          : 'Subscribe'}
    </button>
  );
}
