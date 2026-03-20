import Link from "next/link";
import { RevealAnimation } from "@/components/reveal-animation";
import { getRevealDataByToken } from "@/lib/blind-box-service";

export const dynamic = "force-dynamic";

export default async function RevealPage({
  params
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const payload = await getRevealDataByToken(token);

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-10 sm:px-8 lg:px-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Link
          className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm uppercase tracking-[0.2em] text-white"
          href="/"
        >
          Back To Storefront
        </Link>
      </div>
      <RevealAnimation initialPayload={payload} token={token} />
    </main>
  );
}
