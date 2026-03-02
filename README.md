# AppMasr

AppMasr is an Arabic-first SaaS platform for mobile software in Egypt and MENA.

Tagline: **سوفت الموبايل بالعربي**

## Stack

- Next.js App Router + React Server Components
- Tailwind CSS + Framer Motion
- Supabase (Auth, Postgres, Storage, RLS)
- next-intl (Arabic `ar-EG` + English)
- Stripe subscriptions
- OpenAI automation endpoints
- Vercel-ready

## Core Features

- Mobile software hub (Android tools, repair utilities, flashing guides)
- Download rules:
  - Guest: 1 free download
  - After that: active subscription required
  - Rate-limited per actor (hourly)
- Monetization:
  - Subscription tiers (`basic`, `pro`, `enterprise`)
  - Ads slots (`home_top`, `sidebar`, `content_inline`)
  - Premium content gating
- AI automation:
  - Content generator
  - Description writer
  - SEO metadata generator
- Role model:
  - `admin`, `moderator`, `member`, `visitor`
- Dashboards:
  - AppMasr Studio
  - Admin panel
  - Moderator panel

## Project Structure

- `app/` - App Router pages + API routes
- `components/` - Modular UI components
- `lib/` - Supabase clients, DB services, billing, AI, utilities
- `messages/` - next-intl locale messages
- `supabase/migrations/0001_init.sql` - full schema + RLS

## Environment

Copy `.env.example` to `.env.local` and configure:

- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `OPENAI_MODEL` (optional, default `gpt-4o-mini`)
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_PRICE_BASIC`
- `STRIPE_PRICE_PRO`
- `STRIPE_PRICE_ENTERPRISE`

## Local Development

```bash
npm install
npm run dev
```

Open:

- `http://localhost:3000/ar-EG`
- `http://localhost:3000/en`

## Supabase Setup

1. Create a Supabase project.
2. Run SQL migration from `supabase/migrations/0001_init.sql` in Supabase SQL Editor.
3. Configure Auth email provider and redirect URL:
   - `http://localhost:3000/auth/callback`
4. Create storage buckets as needed for app files/images.

## Stripe Setup

1. Create recurring prices in Stripe for each tier.
2. Put price IDs in env variables.
3. Configure webhook endpoint:
   - `POST /api/billing/webhook`
4. Subscribe events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

## SEO

- Arabic-first localized routing (`/ar-EG`, `/en`)
- Locale alternates/hreflang metadata
- Dynamic sitemap with Arabic URLs
- OpenGraph metadata by locale

## Legal Policy

AppMasr allows only:

- Open-source apps
- Developer-submitted tools
- Educational tutorials

Piracy is blocked by policy and content moderation.

## Deployment (Vercel)

1. Push this repository.
2. Import into Vercel.
3. Add environment variables.
4. Deploy.

Recommended:

- Enable Vercel Analytics
- Use Supabase connection pooling for production
- Set up Stripe webhooks for production domain
