import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

const ONBOARDING_STEPS = [
  {
    step: "01",
    title: "Create or sign in as a Buyer",
    description:
      "Every new account begins with a free Buyer profile so you can apply and track approval status.",
  },
  {
    step: "02",
    title: "Submit your store & portfolio",
    description:
      "Share your studio name, creative focus, and portfolio URL for quality review.",
  },
  {
    step: "03",
    title: "Unlock your Seller Dashboard",
    description:
      "Once approved by an Admin, publish private digital files and keep 90% of every sale.",
  },
] as const;

export function SellerGuestOnboarding() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-4">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          Ready to open your digital storefront?
        </h2>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          Sign in with your Buyer account to submit a Seller application in
          under two minutes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {ONBOARDING_STEPS.map((item) => (
          <div
            key={item.step}
            className="rounded-lg border border-border bg-surface-subtle/50 p-4"
          >
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              Step {item.step}
            </p>
            <h3 className="mt-2 font-heading text-sm font-semibold text-foreground">
              {item.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Link
          href="/login?callbackUrl=/become-a-seller"
          className={buttonVariants({
            variant: "default",
            size: "lg",
            className:
              "h-10 gap-2 bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-hover",
          })}
        >
          Sign in to Apply
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          href="/register?seller=1"
          className={buttonVariants({
            variant: "outline",
            size: "lg",
            className: "h-10 px-6 text-sm font-medium",
          })}
        >
          Register as a Seller
        </Link>
      </div>
    </div>
  );
}
