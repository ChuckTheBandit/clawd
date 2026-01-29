# Receipt-to-Receipt

Track your business profit in 30 seconds a day.

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy the example env file and fill in your credentials:

```bash
cp .env.local.example .env.local
```

You'll need to get keys from:

- **Clerk** (Authentication): https://clerk.com
- **Convex** (Database): https://convex.dev
- **Stripe** (Payments): https://stripe.com

### 3. Set Up Convex

```bash
npx convex dev
```

This will:
1. Log you in to Convex (or prompt you to create an account)
2. Create a new project
3. Generate your types in `convex/_generated/`

### 4. Set Up Clerk

1. Go to https://clerk.com and create an account
2. Create a new application
3. Copy your Publishable Key and Secret Key to `.env.local`
4. Configure the URLs in Clerk dashboard:
   - Sign-in URL: `/sign-in`
   - Sign-up URL: `/sign-up`
   - After sign in: `/`
   - After sign up: `/`

### 5. Set Up Stripe

1. Go to https://stripe.com and create an account
2. Get your API keys from the Dashboard
3. Create a webhook endpoint for `/api/webhooks/stripe`
4. Add the webhook secret to `.env.local`

### 6. Run Locally

```bash
npm run dev
```

Visit http://localhost:3000

## Tech Stack

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS
- **Backend:** Convex (serverless functions + database)
- **Auth:** Clerk
- **Payments:** Stripe
- **Charts:** Recharts
- **Forms:** React Hook Form + Zod

## Project Structure

```
receipt-to-receipt/
├── convex/               # Backend functions
│   ├── schema.ts         # Database schema
│   ├── income.ts         # Income CRUD operations
│   ├── expenses.ts       # Expense CRUD operations
│   ├── dashboard.ts      # Dashboard aggregations
│   └── users.ts          # User management
├── src/
│   ├── app/
│   │   ├── (auth)/       # Sign-in/Sign-up pages
│   │   ├── (dashboard)/  # Protected dashboard pages
│   │   ├── api/          # API routes (webhooks)
│   │   ├── layout.tsx    # Root layout with providers
│   │   └── page.tsx      # Landing page
│   ├── components/       # Reusable UI components
│   ├── lib/              # Utilities
│   └── middleware.ts     # Clerk auth middleware
└── .env.local.example    # Environment variables template
```

## Deployment

### Vercel (Frontend)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Convex (Backend)

Convex deploys automatically when you push to GitHub (if connected).

## License

Proprietary - All rights reserved.
