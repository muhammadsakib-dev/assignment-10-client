import { ArrowLeft, Ban, Mail, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getServerSession } from "@/lib/02-auth/session";
import { getDashboardPathForRole } from "@/lib/06-validations";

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
    <main className="relative flex min-h-[72vh] flex-1 items-center justify-center overflow-hidden px-4 py-14 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="bg-studio-grid absolute inset-0 opacity-[0.28] dark:opacity-[0.16]" />
      </div>

      <section className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-linear-to-r from-destructive/70 via-destructive to-destructive/70"
        />

        <div className="p-6 text-center sm:p-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-destructive/25 bg-destructive-subtle text-destructive">
            {isBlocked ? (
              <Ban className="size-6" aria-hidden="true" />
            ) : (
              <ShieldAlert className="size-6" aria-hidden="true" />
            )}
          </div>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface-subtle/80 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-destructive"
            />
            {isBlocked ? "403 · Account Suspended" : "403 · Access Restricted"}
          </p>

          <h1 className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground">
            {isBlocked
              ? "Your account has been blocked"
              : "Permission required"}
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            {isBlocked
              ? "An administrator has blocked your PixelMart account. Sign-in, purchases, downloads, and dashboard actions are currently disabled."
              : "You do not have access to this role-specific workspace with your current account permissions."}
          </p>

          {isBlocked && (
            <div className="mt-5 rounded-xl border border-border bg-surface-subtle/60 px-4 py-3 text-left text-xs leading-relaxed text-muted-foreground">
              If you believe this suspension was made in error or would like to
              request a review, please reach out to PixelMart Support with your
              account email.
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            {isBlocked ? (
              <Link
                href="/contact"
                className={buttonVariants({
                  variant: "default",
                  className:
                    "h-10 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
                })}
              >
                <Mail className="size-4" aria-hidden="true" />
                Contact Support
              </Link>
            ) : (
              session && (
                <Link
                  href={dashboardHref}
                  className={buttonVariants({
                    variant: "default",
                    className:
                      "h-10 bg-primary text-primary-foreground hover:bg-primary-hover",
                  })}
                >
                  Go to Your Dashboard
                </Link>
              )
            )}

            <Link
              href="/"
              className={buttonVariants({
                variant: "outline",
                className: "h-10 gap-1.5",
              })}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Marketplace
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
