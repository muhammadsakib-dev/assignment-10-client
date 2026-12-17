"use client";

import { cn } from "cn";
import {
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useThemeStore } from "@/stores";
import { BrandLogo } from "./BrandLogo";
import { MarketplaceSearch } from "./MarketplaceSearch";

export interface NavItem {
  label: string;
  href: string;
}

interface MobileNavDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navItems: readonly NavItem[];
  isRouteActive: (href: string) => boolean;
  currentUser: { name: string; email: string } | null | undefined;
  dashboardHref: string;
  isLoggingOut: boolean;
  onLogout: () => Promise<void>;
}

export function MobileNavDrawer({
  open,
  onOpenChange,
  navItems,
  isRouteActive,
  currentUser,
  dashboardHref,
  isLoggingOut,
  onLogout,
}: MobileNavDrawerProps) {
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const setTheme = useThemeStore((state) => state.setTheme);

  const closeDrawer = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Open navigation menu"
            className="size-9 rounded-md border-border bg-card text-foreground lg:hidden"
          />
        }
      >
        <Menu className="size-4" aria-hidden="true" />
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex w-[300px] flex-col gap-0 border-l border-border bg-background p-0 sm:w-[340px]"
      >
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <SheetTitle className="flex items-center">
            <BrandLogo size="sm" onClick={closeDrawer} />
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Curated digital templates, UI kits &amp; assets
          </SheetDescription>
        </SheetHeader>

        <div className="relative z-20 border-b border-border px-4 py-3">
          <MarketplaceSearch variant="compact" onNavigate={closeDrawer} />
        </div>

        <nav
          aria-label="Mobile navigation"
          className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
        >
          <p className="px-3 pb-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Marketplace
          </p>
          {navItems.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={closeDrawer}
                className={cn(
                  "flex min-h-11 items-center justify-between rounded-md px-3 text-sm transition-colors",
                  active
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-foreground/85 hover:bg-muted hover:text-foreground",
                )}
              >
                <span>{item.label}</span>
                <ChevronRight
                  className={cn(
                    "size-4 transition-transform",
                    active ? "text-primary" : "text-muted-foreground/60",
                  )}
                  aria-hidden="true"
                />
              </Link>
            );
          })}

          <Separator className="my-3" />

          <p className="px-3 pb-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Appearance
          </p>
          <div className="grid grid-cols-2 gap-2 px-2">
            <Button
              type="button"
              variant={resolvedTheme === "light" ? "secondary" : "outline"}
              onClick={() => setTheme("light")}
              className={cn(
                "h-9 justify-center gap-2 rounded-md text-xs font-medium",
                resolvedTheme === "light" &&
                  "border-primary/30 bg-accent text-accent-foreground",
              )}
            >
              <Sun className="size-3.5" aria-hidden="true" />
              Light
            </Button>
            <Button
              type="button"
              variant={resolvedTheme === "dark" ? "secondary" : "outline"}
              onClick={() => setTheme("dark")}
              className={cn(
                "h-9 justify-center gap-2 rounded-md text-xs font-medium",
                resolvedTheme === "dark" &&
                  "border-primary/30 bg-accent text-accent-foreground",
              )}
            >
              <Moon className="size-3.5" aria-hidden="true" />
              Dark
            </Button>
          </div>
        </nav>

        <div className="mt-auto border-t border-border bg-surface-subtle/70 p-4">
          {currentUser ? (
            <div className="flex flex-col gap-2.5">
              <div className="rounded-md border border-border bg-card px-3 py-2">
                <p className="truncate text-sm font-medium text-foreground">
                  {currentUser.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {currentUser.email}
                </p>
              </div>
              <Link
                href={dashboardHref}
                onClick={closeDrawer}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-10 w-full gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover",
                )}
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                Dashboard
              </Link>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isLoggingOut}
                onClick={() => void onLogout()}
                className="h-10 w-full gap-2 rounded-md border-border bg-card text-sm font-medium text-foreground hover:bg-muted"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                href="/register"
                onClick={closeDrawer}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover",
                )}
              >
                Create Account
              </Link>
              <Link
                href="/login"
                onClick={closeDrawer}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 w-full rounded-md border-border bg-card text-sm font-medium text-foreground hover:bg-muted",
                )}
              >
                Log in
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
