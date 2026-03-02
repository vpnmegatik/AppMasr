import {NextResponse} from 'next/server';
import {z} from 'zod';
import {getAuthContext} from '@/lib/db/auth';
import {getStripeClient, resolvePriceIdByTier} from '@/lib/billing/stripe';
import {getPublicEnv} from '@/lib/utils/env';

const schema = z.object({
  tier: z.enum(['basic', 'pro', 'enterprise']),
  locale: z.enum(['ar-EG', 'en'])
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const context = await getAuthContext();

    if (!context.userId) {
      return NextResponse.json({message: 'Unauthorized'}, {status: 401});
    }

    const stripe = getStripeClient();
    const {appUrl} = getPublicEnv();
    const priceId = resolvePriceIdByTier(body.tier);

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1
        }
      ],
      success_url: `${appUrl}/${body.locale}/studio?billing=success`,
      cancel_url: `${appUrl}/${body.locale}/pricing?billing=cancel`,
      client_reference_id: context.userId,
      customer_email: context.email ?? undefined,
      subscription_data: {
        metadata: {
          user_id: context.userId,
          tier: body.tier
        }
      },
      metadata: {
        user_id: context.userId,
        tier: body.tier
      }
    });

    return NextResponse.json({checkoutUrl: session.url});
  } catch (error) {
    console.error(error);
    return NextResponse.json({message: 'Failed to create checkout session.'}, {status: 400});
  }
}
