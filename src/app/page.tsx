import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LockKeyhole, Shuffle, Sparkles } from "lucide-react";
import { SkuSelector } from "@/components/sku-selector";
import { appConfig } from "@/lib/config";
import { getStorefrontData } from "@/lib/blind-box-service";
import { centsFromDecimal, formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const storefront = await getStorefrontData();

  const fixedPool = storefront.fixedPool.map((poolItem) => ({
    id: poolItem.sku.id,
    poolItemId: poolItem.id,
    code: poolItem.sku.code,
    name: poolItem.sku.name,
    description: poolItem.sku.description,
    image: poolItem.sku.image,
    retailPrice: centsFromDecimal(poolItem.sku.retailPrice),
    stock: poolItem.sku.stock,
    collection: poolItem.sku.product.collection,
    accent: poolItem.sku.product.accent
  }));

  const randomHighlights = storefront.randomHighlights.map((poolItem) => ({
    id: poolItem.sku.id,
    name: poolItem.sku.name,
    image: poolItem.sku.image,
    collection: poolItem.sku.product.collection,
    weight: poolItem.weight,
    retailPrice: centsFromDecimal(poolItem.sku.retailPrice)
  }));

  return (
    <main className="grain min-h-screen pb-20">
      <div className="mx-auto max-w-7xl px-6 py-8 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.4em] text-gold/70">Shopline Blind Box</p>
            <div className="max-w-3xl space-y-4">
              <h1 className="font-display text-6xl uppercase leading-[0.86] tracking-[0.08em] text-white sm:text-7xl lg:text-[7rem]">
                Fixed desire.
                <br />
                Weighted fate.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-300">
                {appConfig.tagline} Build a box from guaranteed grails, then let the webhook lock
                inventory and draw the final mystery under stock-safe weighted randomness.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-ink"
              href="#build-box"
            >
              Build The Box
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm uppercase tracking-[0.2em] text-white"
              href="/login"
            >
              Admin Access
            </Link>
          </div>
        </header>

        <section className="grid gap-10 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-3">
              <FeatureCard
                icon={<LockKeyhole className="h-5 w-5 text-gold" />}
                title="Fixed slots"
                text="Consumers lock 2-3 exact SKUs from the eligible pool before paying."
              />
              <FeatureCard
                icon={<Shuffle className="h-5 w-5 text-gold" />}
                title="Webhook draw"
                text="Stripe completion triggers weighted random assignment and inventory decrements."
              />
              <FeatureCard
                icon={<Sparkles className="h-5 w-5 text-gold" />}
                title="Luxury reveal"
                text="Fixed selections and random pulls reveal in two separate cinematic phases."
              />
            </div>

            <div className="grid gap-4 rounded-[32px] border border-white/10 bg-white/[0.03] p-6 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-smoke">Dual Relic</p>
                <p className="mt-2 font-display text-4xl uppercase tracking-[0.08em] text-white">
                  {formatCurrency(storefront.tiers[2].totalAmount)}
                </p>
                <p className="mt-2 text-sm text-slate-300">{storefront.tiers[2].label}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-smoke">Trinity Vault</p>
                <p className="mt-2 font-display text-4xl uppercase tracking-[0.08em] text-white">
                  {formatCurrency(storefront.tiers[3].totalAmount)}
                </p>
                <p className="mt-2 text-sm text-slate-300">{storefront.tiers[3].label}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-smoke">Guarantee</p>
                <p className="mt-2 font-display text-4xl uppercase tracking-[0.08em] text-white">
                  Row Locks
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  Fixed picks are re-validated during `checkout.session.completed`.
                </p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[36px] border border-white/10 bg-gradient-to-br from-gold/12 via-white/[0.02] to-transparent p-6 shadow-luxe">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(244,202,100,0.22),transparent_34%)]" />
            <div className="relative space-y-5">
              <p className="text-xs uppercase tracking-[0.38em] text-gold/70">Weighted Random Pool</p>
              <h2 className="font-display text-5xl uppercase tracking-[0.1em] text-white">
                The hidden half
              </h2>
              <p className="max-w-xl text-sm leading-7 text-slate-300">
                Random slots only draw from active, in-stock SKUs. Optional weights bias the pool
                toward high-volume or chase-friendly pieces while staying inventory safe.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                {randomHighlights.map((item) => (
                  <article
                    className="rounded-[28px] border border-white/10 bg-black/20 p-4"
                    key={item.id}
                  >
                    <div className="overflow-hidden rounded-[22px] border border-white/10">
                      <Image
                        alt={item.name}
                        className="h-48 w-full object-cover"
                        height={500}
                        src={item.image}
                        width={500}
                      />
                    </div>
                    <div className="mt-4 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-3xl uppercase tracking-[0.08em] text-white">
                            {item.name}
                          </h3>
                          <p className="text-xs uppercase tracking-[0.26em] text-smoke">
                            {item.collection}
                          </p>
                        </div>
                        <span className="rounded-full border border-gold/20 px-3 py-1 text-xs text-gold">
                          Weight {item.weight}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">
                        Reference value {formatCurrency(item.retailPrice)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-8" id="build-box">
          <SkuSelector items={fixedPool} />
        </section>
      </div>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  text
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center gap-3">
        {icon}
        <p className="text-xs uppercase tracking-[0.24em] text-white">{title}</p>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-300">{text}</p>
    </div>
  );
}
