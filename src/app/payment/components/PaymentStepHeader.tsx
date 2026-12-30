import { cn } from "cn";
import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";

interface PaymentStepHeaderProps {
  userEmail: string;
  backHref: string;
  backLabel: string;
}

const STEPS = [
  { number: 1, label: "Order Review", status: "completed" as const },
  { number: 2, label: "Payment Method", status: "active" as const },
  { number: 3, label: "Confirmation", status: "upcoming" as const },
];

export function PaymentStepHeader({
  userEmail,
  backHref,
  backLabel,
}: PaymentStepHeaderProps) {
  return (
    <header className="space-y-5">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {backLabel}
      </Link>

      <nav aria-label="Checkout progress">
        <ol className="flex flex-wrap items-center gap-2 sm:gap-3">
          {STEPS.map((step, index) => (
            <li key={step.number} className="flex items-center gap-2 sm:gap-3">
              <div
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
                  step.status === "completed" &&
                    "border-success/30 bg-success-subtle text-success",
                  step.status === "active" &&
                    "border-primary/40 bg-primary/10 text-primary",
                  step.status === "upcoming" &&
                    "border-border bg-surface-subtle text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full font-mono text-[10px] font-semibold",
                    step.status === "completed" &&
                      "bg-success text-primary-foreground",
                    step.status === "active" &&
                      "bg-primary text-primary-foreground",
                    step.status === "upcoming" &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  {step.status === "completed" ? (
                    <Check className="size-2.5" aria-hidden="true" />
                  ) : (
                    step.number
                  )}
                </span>
                <span>{step.label}</span>
              </div>

              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden h-px w-6 bg-border sm:inline-block"
                />
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="max-w-2xl">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Payment Phase
        </p>
        <h1 className="mt-1.5 font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground">
          Complete payment with Stripe
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review your Stripe payment details below to complete your
          server-verified order for{" "}
          <span className="font-medium text-foreground">{userEmail}</span>.
        </p>
      </div>
    </header>
  );
}
