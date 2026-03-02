import { z } from 'zod';

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().min(1),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1)
});

const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PRICE_BASIC: z.string().optional(),
  STRIPE_PRICE_PRO: z.string().optional(),
  STRIPE_PRICE_ENTERPRISE: z.string().optional()
});

export function getPublicEnv() {
  const env = {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  };

  const parsed = publicEnvSchema.safeParse(env);
  if (!parsed.success) {
    if (process.env.NODE_ENV === 'production' || typeof window === 'undefined') {
      console.error('Invalid public environment variables', parsed.error.flatten().fieldErrors);
    }
    return {
      appUrl: env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
      supabaseUrl: env.NEXT_PUBLIC_SUPABASE_URL ?? '',
      supabaseAnonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
    };
  }

  return {
    appUrl: parsed.data.NEXT_PUBLIC_APP_URL,
    supabaseUrl: parsed.data.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY
  };
}

export function getServerEnv() {
  if (typeof window !== 'undefined') {
    throw new Error('getServerEnv() must only be used on the server.');
  }

  const parsed = serverEnvSchema.parse(process.env);
  return {
    supabaseServiceRoleKey: parsed.SUPABASE_SERVICE_ROLE_KEY ?? '',
    openAiApiKey: parsed.OPENAI_API_KEY ?? '',
    stripeSecretKey: parsed.STRIPE_SECRET_KEY ?? '',
    stripeWebhookSecret: parsed.STRIPE_WEBHOOK_SECRET ?? '',
    stripePriceBasic: parsed.STRIPE_PRICE_BASIC ?? '',
    stripePricePro: parsed.STRIPE_PRICE_PRO ?? '',
    stripePriceEnterprise: parsed.STRIPE_PRICE_ENTERPRISE ?? ''
  };
}

export function getRequiredSupabasePublicEnv() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();

  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL.');
  }

  if (!supabaseAnonKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }

  return { supabaseUrl, supabaseAnonKey };
}
