import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getServerSession } from "@/lib/session";
import { getDashboardPathForRole } from "@/lib/validations";

export const metadata: Metadata = {
  title: "Access Restricted — PixelMart",
  description: "You do not have permission to view the requested workspace.",
};

interface UnauthorizedPageProps {
  searchParams: Promise<{ reason?: string }>;
}

export default async function UnauthorizedPage({
  searchParams,
}: UnauthorizedPageProps) {
  const [session, resolvedParams] = await Promise.all([
    getServerSession(),
    searchParams,
  ]);
  const isBlocked =
    session?.accountStatus === "blocked" || resolvedParams.reason === "blocked";
  const dashboardHref = session
    ? getDashboardPathForRole(session.role)
    : "/login";

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-destructive-subtle text-destructive">
        <ShieldAlert className="size-5" aria-hidden="true" />
      </div>

      <p className="mt-4 font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
        403 · Access Restricted
      </p>
      <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {isBlocked ? "Account suspended" : "Permission required"}
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
        {isBlocked
          ? "Your PixelMart account is currently blocked by an administrator. Contact support if you believe this is a mistake."
          : "You do not have access to this role-specific workspace with your current account permissions."}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {session && !isBlocked && (
          <Link
            href={dashboardHref}
            className={buttonVariants({
              variant: "default",
              className:
                "h-9 bg-primary text-primary-foreground hover:bg-primary-hover",
            })}
          >
            Go to Your Dashboard
          </Link>
        )}
        <Link
          href="/"
          className={buttonVariants({
            variant: "outline",
            className: "h-9",
          })}
        >
          Back to Marketplace
        </Link>
      </div>
    </main>
  );
}
