import Stripe from 'stripe';
import { getServerEnv } from '@/lib/utils/env';

let stripeClient: Stripe | null = null;

export function getStripeClient() {
  if (stripeClient) return stripeClient;

  const { stripeSecretKey } = getServerEnv();
  if (!stripeSecretKey) {
    throw new Error('STRIPE_SECRET_KEY is not configured.');
  }

  stripeClient = new Stripe(stripeSecretKey, {
    apiVersion: '2025-08-27.basil'
  });

  return stripeClient;
}

export function resolvePriceIdByTier(tier: 'basic' | 'pro' | 'enterprise') {
  const { stripePriceBasic, stripePricePro, stripePriceEnterprise } = getServerEnv();

  const map = {
    basic: stripePriceBasic,
    pro: stripePricePro,
    enterprise: stripePriceEnterprise
  };

  const priceId = map[tier];

  if (!priceId) {
    throw new Error(`Missing Stripe price id for tier: ${tier}`);
  }

  return priceId;
}

export function resolveTierByPriceId(priceId: string): 'basic' | 'pro' | 'enterprise' {
  const { stripePriceBasic, stripePricePro, stripePriceEnterprise } = getServerEnv();

  if (priceId === stripePriceBasic) return 'basic';
  if (priceId === stripePricePro) return 'pro';
  if (priceId === stripePriceEnterprise) return 'enterprise';

  throw new Error(`Unknown Stripe price id: ${priceId}`);
}
