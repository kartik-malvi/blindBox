"use client";

import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles, ShieldCheck, Shuffle } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { blindBoxTiers } from "@/lib/blind-box";
import { formatCurrency } from "@/lib/utils";
import { useBlindBoxStore } from "@/store/blind-box-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const checkoutClientSchema = z.object({
  email: z.string().trim().email()
});

type CheckoutClientValues = z.infer<typeof checkoutClientSchema>;

type SelectorItem = {
  id: string;
  poolItemId: string;
  code: string;
  name: string;
  description: string | null;
  image: string;
  retailPrice: number;
  stock: number;
  collection: string | null;
  accent: string | null;
};

export function SkuSelector({ items }: { items: SelectorItem[] }) {
  const { selectedSkuIds, toggleSku, clearSelection } = useBlindBoxStore();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const selectedCount = selectedSkuIds.length;
  const activeTier =
    selectedCount === 2 || selectedCount === 3 ? blindBoxTiers[selectedCount] : null;

  const form = useForm<CheckoutClientValues>({
    resolver: zodResolver(checkoutClientSchema),
    defaultValues: {
      email: ""
    }
  });

  function submitCheckout(values: CheckoutClientValues) {
    if (selectedCount < 2 || selectedCount > 3) {
      setCheckoutError("Choose exactly 2 or 3 fixed SKUs before checkout.");
      return;
    }

    setCheckoutError(null);

    startTransition(async () => {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: values.email,
          selectedSkuIds
        })
      });

      const payload = (await response.json()) as { checkoutUrl?: string; error?: string };

      if (!response.ok || !payload.checkoutUrl) {
        setCheckoutError(payload.error ?? "Checkout could not be created.");
        return;
      }

      clearSelection();
      window.location.href = payload.checkoutUrl;
    });
  }

  return (
    <section className="grid gap-8 lg:grid-cols-[1.55fr_0.95fr]">
      <div className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.38em] text-gold/70">Eligible Fixed Pool</p>
            <h2 className="font-display text-4xl uppercase tracking-[0.08em] text-white sm:text-5xl">
              Claim Your Certainties
            </h2>
          </div>
          <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-smoke">
            {selectedCount}/3 locked
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const selected = selectedSkuIds.includes(item.id);

            return (
              <button
                key={item.id}
                className={cn(
                  "group rounded-[28px] border p-5 text-left transition",
                  selected
                    ? "border-gold/60 bg-gold/10 shadow-glow"
                    : "border-white/10 bg-white/[0.03] hover:border-gold/25 hover:bg-white/[0.06]"
                )}
                onClick={() => toggleSku(item.id)}
                type="button"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-smoke">
                    {item.code}
                  </span>
                  <span
                    className={cn(
                      "text-xs uppercase tracking-[0.24em]",
                      selected ? "text-gold" : "text-smoke"
                    )}
                  >
                    {selected ? "Selected" : "Tap To Select"}
                  </span>
                </div>

                <div className="mt-5 overflow-hidden rounded-[24px] border border-white/10 bg-gradient-to-br from-white/5 to-transparent">
                  <Image
                    alt={item.name}
                    className="h-64 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    height={720}
                    priority={false}
                    src={item.image}
                    width={720}
                  />
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-3xl uppercase tracking-[0.08em] text-white">
                        {item.name}
                      </h3>
                      <p className="text-xs uppercase tracking-[0.28em] text-smoke">
                        {item.collection}
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white">
                      Stock {item.stock}
                    </span>
                  </div>

                  <p className="max-w-md text-sm leading-6 text-slate-300">{item.description}</p>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-smoke">Retail Reference</span>
                    <span className="font-semibold text-gold">
                      {formatCurrency(item.retailPrice)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <aside className="sticky top-8 h-fit rounded-[30px] border border-white/10 bg-white/[0.04] p-6 shadow-luxe backdrop-blur-xl">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.34em] text-gold/70">Blind Box Logic</p>
            <h3 className="font-display text-4xl uppercase tracking-[0.1em] text-white">
              Curated Chaos
            </h3>
            <p className="text-sm leading-6 text-slate-300">
              Choose 2 or 3 fixed collectibles. Stripe confirms payment. The webhook re-checks
              stock, locks inventory rows, then assigns the same number of weighted random pulls.
            </p>
          </div>

          <div className="grid gap-3">
            <div className="rounded-3xl border border-white/10 bg-veil p-4">
              <div className="flex items-center gap-3 text-white">
                <ShieldCheck className="h-5 w-5 text-gold" />
                <span className="text-sm font-semibold uppercase tracking-[0.18em]">
                  2 picks = 2 random
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-300">
                {formatCurrency(blindBoxTiers[2].totalAmount)} for the Dual Relic configuration.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-veil p-4">
              <div className="flex items-center gap-3 text-white">
                <Shuffle className="h-5 w-5 text-gold" />
                <span className="text-sm font-semibold uppercase tracking-[0.18em]">
                  3 picks = 3 random
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-300">
                {formatCurrency(blindBoxTiers[3].totalAmount)} for the Trinity Vault configuration.
              </p>
            </div>
          </div>

          <div className="rounded-[28px] border border-gold/20 bg-gradient-to-br from-gold/10 via-white/[0.03] to-transparent p-5">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-gold" />
              <p className="text-xs uppercase tracking-[0.28em] text-gold/80">Checkout</p>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-3xl font-display uppercase tracking-[0.08em] text-white">
                {activeTier ? activeTier.name : "Select 2-3 Picks"}
              </p>
              <p className="text-sm text-slate-300">
                {activeTier ? activeTier.label : "Your mystery tier unlocks once the fixed slots are full."}
              </p>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>Fixed slots</span>
                <span>{selectedCount}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm text-slate-300">
                <span>Random slots</span>
                <span>{selectedCount === 2 || selectedCount === 3 ? selectedCount : "Pending"}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-sm font-semibold text-white">
                <span>Total</span>
                <span>{activeTier ? formatCurrency(activeTier.totalAmount) : "Choose picks"}</span>
              </div>
            </div>

            <form className="mt-5 space-y-4" onSubmit={form.handleSubmit(submitCheckout)}>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-[0.28em] text-smoke" htmlFor="checkout-email">
                  Delivery Email
                </label>
                <Input
                  id="checkout-email"
                  placeholder="collector@vault.club"
                  type="email"
                  {...form.register("email")}
                />
                {form.formState.errors.email ? (
                  <p className="text-xs text-amber-300">{form.formState.errors.email.message}</p>
                ) : null}
              </div>

              {checkoutError ? <p className="text-sm text-amber-300">{checkoutError}</p> : null}

              <Button className="w-full" disabled={isPending} type="submit">
                {isPending ? "Forging Checkout..." : "Proceed To Stripe"}
              </Button>
            </form>
          </div>
        </div>
      </aside>
    </section>
  );
}
