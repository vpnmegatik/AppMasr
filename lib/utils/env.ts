const requiredPublicVars = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'] as const;

function readEnv(name: string) {
  const value = process.env[name];
  return value && value.length > 0 ? value : undefined;
}

export function getPublicEnv() {
  const missing = requiredPublicVars.filter((key) => !readEnv(key));

  if (missing.length > 0 && process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required public env vars: ${missing.join(', ')}`);
  }

  return {
    appUrl: readEnv('NEXT_PUBLIC_APP_URL') ?? 'http://localhost:3000',
    supabaseUrl: readEnv('NEXT_PUBLIC_SUPABASE_URL') ?? '',
    supabaseAnonKey: readEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') ?? ''
  };
}

export function getServerEnv() {
  return {
    supabaseServiceRoleKey: readEnv('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    openAiApiKey: readEnv('OPENAI_API_KEY') ?? '',
    stripeSecretKey: readEnv('STRIPE_SECRET_KEY') ?? '',
    stripeWebhookSecret: readEnv('STRIPE_WEBHOOK_SECRET') ?? '',
    stripePriceBasic: readEnv('STRIPE_PRICE_BASIC') ?? '',
    stripePricePro: readEnv('STRIPE_PRICE_PRO') ?? '',
    stripePriceEnterprise: readEnv('STRIPE_PRICE_ENTERPRISE') ?? ''
  };
}
