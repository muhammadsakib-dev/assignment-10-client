import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — PixelMart",
  description:
    "How PixelMart handles authentication sessions, digital files, and payment metadata.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
      <div>
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Legal
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Privacy Policy
        </h1>
      </div>

      <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-heading text-base font-semibold text-foreground">
          1. Account &amp; Session Data
        </h2>
        <p>
          Authentication sessions are managed through Better Auth with HTTP-only
          signed cookies and short-lived asymmetric JWTs stored exclusively
          server-side between Next.js and Express.
        </p>

        <h2 className="pt-2 font-heading text-base font-semibold text-foreground">
          2. Payments &amp; Financial Security
        </h2>
        <p>
          Card and mobile banking checkout credentials are collected solely by
          Stripe and SSLCommerz. PixelMart stores only non-sensitive transaction
          references, verified payment status, and order receipts.
        </p>

        <h2 className="pt-2 font-heading text-base font-semibold text-foreground">
          3. Private Digital Assets
        </h2>
        <p>
          Uploaded seller packages are stored outside public web roots and
          streamed only after verifying user authentication, active account
          status, and a paid order containing the requested asset.
        </p>
      </section>
    </main>
  );
}
