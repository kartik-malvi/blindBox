import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl items-center px-6 py-12 sm:px-8">
      <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <section className="space-y-6">
          <p className="text-xs uppercase tracking-[0.38em] text-gold/70">Admin Access</p>
          <h1 className="font-display text-6xl uppercase tracking-[0.08em] text-white sm:text-7xl">
            Curator Console
          </h1>
          <p className="max-w-xl text-base leading-7 text-slate-300">
            Inventory, pool composition, and weighted random probabilities are managed here through
            a protected NextAuth credentials flow.
          </p>
          <Link
            className="inline-flex rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm uppercase tracking-[0.2em] text-white"
            href="/"
          >
            Back To Storefront
          </Link>
        </section>

        <section className="rounded-[32px] border border-white/10 bg-white/[0.04] p-8 shadow-luxe">
          <p className="text-xs uppercase tracking-[0.34em] text-gold/70">Credentials</p>
          <h2 className="mt-3 font-display text-4xl uppercase tracking-[0.1em] text-white">
            Sign in
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Use the seeded admin account defined by `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
          </p>
          <div className="mt-8">
            <Suspense fallback={<div className="text-sm text-slate-300">Loading sign-in...</div>}>
              <LoginForm />
            </Suspense>
          </div>
        </section>
      </div>
    </main>
  );
}
