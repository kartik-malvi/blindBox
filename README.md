# Shopline Blind Box

Full-stack blind box commerce app built with Next.js 14 App Router, Tailwind CSS, Prisma + PostgreSQL, NextAuth credentials auth, Stripe Checkout, and Zustand.

## Features

- Consumers select exactly 2 or 3 fixed SKUs from the eligible pool.
- Stripe Checkout handles payment collection.
- `checkout.session.completed` is the only trigger for final SKU assignment.
- Fixed SKUs are re-validated at payment time.
- Inventory decrements happen inside a Prisma `$transaction` with PostgreSQL row locks.
- Random slots are assigned with weighted, in-stock-only selection.
- Admin panel manages stock, fixed/random pool membership, and weights.
- Reveal page separates fixed picks and random pulls with a motion-heavy post-purchase experience.

## Required env

Copy `.env.example` to `.env` and set:

```bash
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
APP_URL="http://localhost:3000"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
ADMIN_EMAIL="admin@shopline.example"
ADMIN_PASSWORD="ChangeMe12345!"
```

## Local setup

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

## Stripe webhook forwarding

Use the Stripe CLI during local development:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Then copy the emitted webhook secret into `STRIPE_WEBHOOK_SECRET`.

## Sign-in

- Admin login page: `/login`
- Storefront: `/`
- Reveal route: `/reveal/[token]`

The seeded admin account uses `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
