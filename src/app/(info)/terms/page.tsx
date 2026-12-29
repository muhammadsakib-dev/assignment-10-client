import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions — PixelMart",
  description:
    "Marketplace licensing, creator 90/10 revenue split, and review policies on PixelMart.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
      <div>
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Legal
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Terms &amp; Conditions
        </h1>
      </div>

      <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-heading text-base font-semibold text-foreground">
          1. Marketplace Roles &amp; Moderation
        </h2>
        <p>
          New registrations start with the Buyer role. Seller privileges unlock
          only after submitting a valid portfolio URL and receiving Admin
          approval. All submitted digital products remain hidden until approved
          by an Admin.
        </p>

        <h2 className="pt-2 font-heading text-base font-semibold text-foreground">
          2. Commission &amp; Creator Earnings
        </h2>
        <p>
          PixelMart applies a flat 10% platform fee on verified paid sales and
          allocates 90% net earnings to the asset creator. Unverified or pending
          orders never count toward revenue or download access.
        </p>

        <h2 className="pt-2 font-heading text-base font-semibold text-foreground">
          3. Verified Reviews &amp; Account Integrity
        </h2>
        <p>
          Buyers may submit one review per successfully purchased asset and
          cannot review their own listings. Blocked accounts immediately lose
          access to authenticated operations and file downloads.
        </p>
      </section>
    </main>
  );
}
