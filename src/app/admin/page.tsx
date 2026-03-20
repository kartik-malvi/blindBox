import { PoolItemType } from "@prisma/client";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { SubmitButton } from "@/components/admin/submit-button";
import { requireAdmin } from "@/lib/auth";
import { getAdminPoolTable } from "@/lib/blind-box-service";
import { formatCurrency, centsFromDecimal } from "@/lib/utils";
import { updatePoolItemAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await requireAdmin();
  const rows = await getAdminPoolTable();

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-10 sm:px-8 lg:px-10">
      <header className="flex flex-col gap-4 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.38em] text-gold/70">Protected Admin Panel</p>
          <h1 className="font-display text-6xl uppercase tracking-[0.08em] text-white">
            Pool Control
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-slate-300">
            Signed in as {session.user.email}. Adjust stock counts, fixed eligibility, random pool
            participation, and weighted probability directly against the Prisma data model.
          </p>
        </div>
        <SignOutButton />
      </header>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <StatCard label="Total SKUs" value={String(rows.length)} />
        <StatCard
          label="Fixed Pool"
          value={String(
            rows.filter((sku) =>
              sku.poolItems.some((poolItem) => poolItem.type === PoolItemType.FIXED && poolItem.isActive)
            ).length
          )}
        />
        <StatCard
          label="Random Pool"
          value={String(
            rows.filter((sku) =>
              sku.poolItems.some((poolItem) => poolItem.type === PoolItemType.RANDOM && poolItem.isActive)
            ).length
          )}
        />
      </section>

      <section className="mt-8 grid gap-5 xl:grid-cols-2">
        {rows.map((sku) => {
          const fixedPoolItem = sku.poolItems.find((item) => item.type === PoolItemType.FIXED);
          const randomPoolItem = sku.poolItems.find((item) => item.type === PoolItemType.RANDOM);

          return (
            <form
              action={updatePoolItemAction}
              className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6"
              key={sku.id}
            >
              <input name="skuId" type="hidden" value={sku.id} />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-gold/70">{sku.code}</p>
                  <h2 className="mt-2 font-display text-4xl uppercase tracking-[0.08em] text-white">
                    {sku.name}
                  </h2>
                  <p className="mt-2 text-sm text-slate-300">{sku.product.collection}</p>
                </div>
                <div className="rounded-full border border-gold/20 px-4 py-2 text-sm text-gold">
                  {formatCurrency(centsFromDecimal(sku.retailPrice))}
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-smoke">Stock</span>
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-veil px-4 py-3 text-white outline-none focus:border-gold/50"
                    defaultValue={sku.stock}
                    min={0}
                    name="stock"
                    type="number"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-smoke">Weight</span>
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-veil px-4 py-3 text-white outline-none focus:border-gold/50"
                    defaultValue={randomPoolItem?.weight ?? 1}
                    min={0}
                    name="weight"
                    type="number"
                  />
                </label>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <label className="flex items-center justify-between rounded-2xl border border-white/10 bg-veil px-4 py-4 text-sm text-white">
                  <span>Eligible fixed slot</span>
                  <input
                    defaultChecked={Boolean(fixedPoolItem?.isActive)}
                    name="fixedEnabled"
                    type="checkbox"
                  />
                </label>
                <label className="flex items-center justify-between rounded-2xl border border-white/10 bg-veil px-4 py-4 text-sm text-white">
                  <span>Eligible random slot</span>
                  <input
                    defaultChecked={Boolean(randomPoolItem?.isActive)}
                    name="randomEnabled"
                    type="checkbox"
                  />
                </label>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-300">
                {sku.description ?? "No description set."}
              </p>

              <div className="mt-6">
                <SubmitButton label="Save Pool Settings" />
              </div>
            </form>
          );
        })}
      </section>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5">
      <p className="text-xs uppercase tracking-[0.28em] text-smoke">{label}</p>
      <p className="mt-3 font-display text-5xl uppercase tracking-[0.08em] text-white">{value}</p>
    </div>
  );
}
