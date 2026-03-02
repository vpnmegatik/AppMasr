import {NextResponse} from 'next/server';
import Stripe from 'stripe';
import {getServerEnv} from '@/lib/utils/env';
import {getStripeClient, resolveTierByPriceId} from '@/lib/billing/stripe';
import {upsertSubscriptionFromStripe} from '@/lib/db/subscriptions';

export const runtime = 'nodejs';

function normalizeStatus(status: Stripe.Subscription.Status): 'active' | 'canceled' | 'past_due' | 'incomplete' {
  if (status === 'active' || status === 'trialing') return 'active';
  if (status === 'canceled' || status === 'unpaid') return 'canceled';
  if (status === 'past_due') return 'past_due';
  return 'incomplete';
}

export async function POST(request: Request) {
  try {
    const stripe = getStripeClient();
    const {stripeWebhookSecret} = getServerEnv();

    if (!stripeWebhookSecret) {
      return NextResponse.json({message: 'Webhook secret is missing.'}, {status: 500});
    }

    const signature = request.headers.get('stripe-signature');
    if (!signature) {
      return NextResponse.json({message: 'Missing stripe signature.'}, {status: 400});
    }

    const body = await request.text();
    const event = stripe.webhooks.constructEvent(body, signature, stripeWebhookSecret);

    if (
      event.type === 'customer.subscription.created' ||
      event.type === 'customer.subscription.updated' ||
      event.type === 'customer.subscription.deleted'
    ) {
      const subscription = event.data.object as Stripe.Subscription;
      const item = subscription.items.data[0];
      const priceId = item?.price?.id;
      const userId = subscription.metadata.user_id;

      if (priceId && userId) {
        await upsertSubscriptionFromStripe({
          userId,
          tier: resolveTierByPriceId(priceId),
          status: normalizeStatus(subscription.status),
          providerSubscriptionId: subscription.id,
          currentPeriodStart: subscription.current_period_start
            ? new Date(subscription.current_period_start * 1000).toISOString()
            : null,
          currentPeriodEnd: subscription.current_period_end
            ? new Date(subscription.current_period_end * 1000).toISOString()
            : null
        });
      }
    }

    return NextResponse.json({received: true});
  } catch (error) {
    console.error(error);
    return NextResponse.json({message: 'Webhook processing failed.'}, {status: 400});
  }
}
