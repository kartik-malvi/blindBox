"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Gem, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

type RevealItem = {
  id: string;
  slotIndex: number;
  name: string;
  image: string;
  collection: string | null;
  description: string | null;
  retailPrice: number;
  weightUsed?: number | null;
};

type RevealPayload = {
  orderId: string;
  revealToken: string;
  status: string;
  totalAmount: number;
  fixedSlotCount: number;
  randomSlotCount: number;
  notes: string | null;
  fixedItems: RevealItem[];
  randomItems: RevealItem[];
  createdAt: string;
};

export function RevealAnimation({
  initialPayload,
  token
}: {
  initialPayload: RevealPayload | null;
  token: string;
}) {
  const [payload, setPayload] = useState<RevealPayload | null>(initialPayload);
  const [stage, setStage] = useState<"idle" | "fixed" | "random" | "complete">("idle");
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (payload?.status === "ASSIGNED" || payload?.status === "REVEALED") {
      return;
    }

    const interval = window.setInterval(async () => {
      const response = await fetch(`/api/reveal/${token}`, {
        cache: "no-store"
      });

      if (!response.ok) {
        return;
      }

      const nextPayload = (await response.json()) as RevealPayload;
      setPayload(nextPayload);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [payload?.status, token]);

  useEffect(() => {
    if (!payload || (payload.status !== "ASSIGNED" && payload.status !== "REVEALED")) {
      return;
    }

    if (reduceMotion) {
      setStage("complete");
      return;
    }

    const timers = [
      window.setTimeout(() => setStage("fixed"), 600),
      window.setTimeout(() => setStage("random"), 2400),
      window.setTimeout(() => setStage("complete"), 4400)
    ];

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [payload, reduceMotion]);

  const headline = useMemo(() => {
    if (!payload) {
      return "Reveal token not found";
    }

    if (payload.status === "REVIEW_REQUIRED") {
      return "Manual review required";
    }

    if (payload.status === "ASSIGNED" || payload.status === "REVEALED") {
      return "The vault is open";
    }

    return "Sealing the weighted pull";
  }, [payload]);

  if (!payload) {
    return (
      <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-10 text-center text-slate-300">
        Reveal token could not be resolved.
      </div>
    );
  }

  const ready = payload.status === "ASSIGNED" || payload.status === "REVEALED";

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[36px] border border-white/10 bg-gradient-to-br from-white/[0.04] via-transparent to-gold/10 px-6 py-10 shadow-luxe sm:px-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(244,202,100,0.18),transparent_30%)]" />
        <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="space-y-5">
            <p className="text-xs uppercase tracking-[0.38em] text-gold/70">Post-Purchase Reveal</p>
            <h1 className="font-display text-5xl uppercase tracking-[0.1em] text-white sm:text-6xl">
              {headline}
            </h1>
            <p className="max-w-xl text-sm leading-7 text-slate-300">
              Fixed choices and webhook-selected random pulls are revealed separately so the
              certainty lands first and the weighted surprise lands second.
            </p>
            <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.24em] text-smoke">
              <span className="rounded-full border border-white/10 px-3 py-2">
                Order {payload.orderId.slice(-8)}
              </span>
              <span className="rounded-full border border-white/10 px-3 py-2">
                Paid {formatCurrency(payload.totalAmount)}
              </span>
              <span className="rounded-full border border-white/10 px-3 py-2">
                {payload.fixedSlotCount} fixed / {payload.randomSlotCount} random
              </span>
            </div>
            {payload.status === "REVIEW_REQUIRED" ? (
              <p className="max-w-xl text-sm text-amber-300">
                {payload.notes ?? "A stock conflict was detected after payment. Admin review is required."}
              </p>
            ) : null}
          </div>

          <motion.div
            animate={
              ready
                ? {
                    scale: [1, 1.03, 1],
                    rotate: [0, -2, 2, 0]
                  }
                : {
                    scale: [1, 1.02, 1],
                    rotate: [0, 1, -1, 0]
                  }
            }
            className="relative mx-auto flex h-[320px] w-full max-w-[360px] items-center justify-center"
            transition={{ duration: ready ? 1.6 : 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="absolute inset-0 rounded-full bg-gold/15 blur-3xl" />
            <div className="absolute inset-[10%] rounded-[32px] border border-gold/40 bg-gradient-to-br from-gold/20 via-white/5 to-black/40 p-6">
              <div className="flex h-full flex-col justify-between rounded-[24px] border border-white/10 bg-black/40 p-6 backdrop-blur">
                <div className="flex items-center justify-between text-sm uppercase tracking-[0.28em] text-gold/80">
                  <span>Vault Box</span>
                  <Gem className="h-5 w-5" />
                </div>
                <div className="space-y-4">
                  <div className="h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
                  <div className="font-display text-5xl uppercase tracking-[0.14em] text-white">
                    Reveal
                  </div>
                  <div className="text-sm leading-6 text-slate-300">
                    {ready
                      ? "The webhook has cleared stock, assigned your mystery pulls, and unlocked the chamber."
                      : "Stripe payment is complete. The webhook is validating stock and executing the weighted draw."}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm text-gold">
                  <Sparkles className="h-4 w-4" />
                  <span>{ready ? "Assignment complete" : "Awaiting assignment"}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {ready ? (
        <div className="space-y-8">
          <RevealStrip
            active={stage === "fixed" || stage === "random" || stage === "complete"}
            eyebrow="Fixed Slots"
            items={payload.fixedItems}
            tone="steady"
          />
          <RevealStrip
            active={stage === "random" || stage === "complete"}
            eyebrow="Random Slots"
            items={payload.randomItems}
            tone="volatile"
          />
        </div>
      ) : (
        <section className="rounded-[32px] border border-white/10 bg-white/[0.03] p-8">
          <p className="text-sm uppercase tracking-[0.32em] text-gold/70">Webhook Status</p>
          <h2 className="mt-3 font-display text-4xl uppercase tracking-[0.1em] text-white">
            Processing inventory locks
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
            The reveal page polls until `checkout.session.completed` finalizes stock validation and
            weighted SKU assignment. If the selected fixed items went out of stock after checkout
            started, the order is moved into manual review.
          </p>
        </section>
      )}

      {ready ? (
        <div className="flex justify-center">
          <Button onClick={() => setStage("complete")} variant="secondary">
            Keep The Chamber Open
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function RevealStrip({
  items,
  eyebrow,
  active,
  tone
}: {
  items: RevealItem[];
  eyebrow: string;
  active: boolean;
  tone: "steady" | "volatile";
}) {
  return (
    <section className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-gold/70">{eyebrow}</p>
          <h2 className="mt-2 font-display text-4xl uppercase tracking-[0.1em] text-white">
            {tone === "steady" ? "Your locked selections" : "Your weighted pulls"}
          </h2>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {active
            ? items.map((item, index) => (
                <motion.article
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  className="overflow-hidden rounded-[28px] border border-white/10 bg-veil"
                  initial={{ opacity: 0, y: 32, rotateX: tone === "volatile" ? 10 : 0 }}
                  key={item.id}
                  transition={{ delay: index * 0.18, duration: 0.55, ease: "easeOut" }}
                >
                  <div className="border-b border-white/10 bg-gradient-to-r from-white/5 to-transparent px-4 py-3 text-xs uppercase tracking-[0.26em] text-smoke">
                    Slot {item.slotIndex + 1}
                  </div>
                  <div className="overflow-hidden">
                    <Image
                      alt={item.name}
                      className="h-72 w-full object-cover"
                      height={720}
                      src={item.image}
                      width={720}
                    />
                  </div>
                  <div className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-3xl uppercase tracking-[0.08em] text-white">
                          {item.name}
                        </h3>
                        <p className="text-xs uppercase tracking-[0.24em] text-smoke">
                          {item.collection}
                        </p>
                      </div>
                      <span className="rounded-full border border-gold/20 px-3 py-1 text-xs text-gold">
                        {formatCurrency(item.retailPrice)}
                      </span>
                    </div>
                    <p className="text-sm leading-6 text-slate-300">{item.description}</p>
                    {tone === "volatile" ? (
                      <p className="text-xs uppercase tracking-[0.24em] text-gold/75">
                        Weight used: {item.weightUsed ?? 1}
                      </p>
                    ) : null}
                  </div>
                </motion.article>
              ))
            : null}
        </AnimatePresence>
      </div>
    </section>
  );
}
