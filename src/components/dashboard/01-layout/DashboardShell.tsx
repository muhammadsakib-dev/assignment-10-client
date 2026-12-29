"use client";

import { useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { motion } from "framer-motion";
import { ArrowUpRight, LogOut, Menu, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ComponentType, type ReactNode, useState } from "react";
import { toast } from "sonner";
import { BrandLogo, CartDrawer, ThemeToggle } from "@/components/shared";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { signOut } from "@/lib/02-auth/auth-client";
import { MOTION_DURATION, MOTION_EASE, MOTION_SPRING } from "@/lib/05-motion";
import { useCartStore } from "@/stores";
import type { SessionUser } from "@/types";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  exact?: boolean;
}

interface DashboardShellProps {
  roleLabel: string;
  user: SessionUser;
  profileHref: string;
  navItems: readonly DashboardNavItem[];
  children: ReactNode;
}

function isNavItemActive(pathname: string, item: DashboardNavItem): boolean {
  if (item.exact) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function SidebarBody({
  roleLabel,
  user,
  profileHref,
  navItems,
  pathname,
  indicatorLayoutId,
  isSigningOut,
  inDrawer = false,
  onNavigate,
  onSignOut,
}: {
  roleLabel: string;
  user: SessionUser;
  profileHref: string;
  navItems: readonly DashboardNavItem[];
  pathname: string;
  indicatorLayoutId?: string;
  isSigningOut: boolean;
  inDrawer?: boolean;
  onNavigate?: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-card">
      <div
        className={cn(
          "flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-5",
          inDrawer && "pr-12",
        )}
      >
        <BrandLogo />
        <span className="rounded-sm border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
          {roleLabel}
        </span>
      </div>

      <nav
        aria-label={`${roleLabel} dashboard navigation`}
        className="flex-1 space-y-1 overflow-y-auto p-3"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {active &&
                (indicatorLayoutId ? (
                  <motion.span
                    layoutId={indicatorLayoutId}
                    transition={MOTION_SPRING}
                    aria-hidden="true"
                    className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-primary"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-primary"
                  />
                ))}
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-border p-3.5">
        <Link
          href={profileHref}
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-md border border-border bg-surface-subtle/60 p-2.5 transition-colors hover:border-primary/40 hover:bg-muted"
        >
          <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name}
                fill
                sizes="36px"
                className="object-cover"
              />
            ) : (
              <User
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-xs font-semibold text-foreground">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {user.email}
            </p>
          </div>
        </Link>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSigningOut}
          onClick={onSignOut}
          className="h-9 w-full justify-center gap-2 rounded-md border-border bg-card text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
        </Button>
      </div>
    </div>
  );
}

export function DashboardShell({
  roleLabel,
  user,
  profileHref,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const activeItem = navItems.find((item) => isNavItemActive(pathname, item));
  const pageTitle = activeItem?.label ?? `${roleLabel} Dashboard`;

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      queryClient.clear();
      useCartStore.getState().setDrawerOpen(false);
      setMobileOpen(false);
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-border">
        <SidebarBody
          roleLabel={roleLabel}
          user={user}
          profileHref={profileHref}
          navItems={navItems}
          pathname={pathname}
          indicatorLayoutId="dashboard-desktop-nav-accent"
          isSigningOut={isSigningOut}
          onSignOut={() => void handleSignOut()}
        />
      </aside>

      {/* Mobile / Tablet Navigation Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>{roleLabel} Navigation</SheetTitle>
          </SheetHeader>
          <SidebarBody
            roleLabel={roleLabel}
            user={user}
            profileHref={profileHref}
            navItems={navItems}
            pathname={pathname}
            isSigningOut={isSigningOut}
            inDrawer
            onNavigate={() => setMobileOpen(false)}
            onSignOut={() => void handleSignOut()}
          />
        </SheetContent>
      </Sheet>

      {/* Right Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Open dashboard menu"
              onClick={() => setMobileOpen(true)}
              className="h-9 w-9 shrink-0 rounded-md lg:hidden"
            >
              <Menu className="size-4" aria-hidden="true" />
            </Button>

            <h1 className="truncate font-heading text-base font-semibold tracking-tight text-foreground sm:text-lg">
              {pageTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {roleLabel === "Buyer" && <CartDrawer />}

            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-9 gap-1.5 rounded-md border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted",
              )}
            >
              <span>Marketplace</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>

            <ThemeToggle />

            <Link
              href={profileHref}
              aria-label="View and edit profile"
              className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card transition-colors hover:border-primary/50"
            >
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name}
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              ) : (
                <User
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
            className="mx-auto w-full max-w-6xl"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
