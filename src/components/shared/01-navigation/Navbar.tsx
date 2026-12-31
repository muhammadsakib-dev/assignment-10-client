"use client";

import { useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { motion } from "framer-motion";
import { LayoutDashboard, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { signOut, useSession } from "@/lib/02-auth/auth-client";
import { MOTION_SPRING } from "@/lib/05-motion";
import { getDashboardPathForRole } from "@/lib/06-validations";
import { useCartStore } from "@/stores";
import { MarketplaceSearch } from "../02-search";
import { CartDrawer } from "../03-commerce";
import { BrandLogo } from "./BrandLogo";
import { MobileNavDrawer, type NavItem } from "./MobileNavDrawer";
import { ThemeToggle } from "./ThemeToggle";

const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-a-seller" },
];

export function Navbar() {
  const pathname = usePathname();

  const hideNavbar =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/dashboard");
  if (hideNavbar) {
    return null;
  }

  return <NavbarContent pathname={pathname} />;
}

function NavbarContent({ pathname }: { pathname: string }) {
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { data: session, isPending: isSessionPending } = useSession();

  const currentUser = session?.user;
  const userRecord = currentUser as Record<string, unknown> | undefined;
  const dashboardHref = getDashboardPathForRole(userRecord?.role);

  const isRouteActive = (href: string): boolean => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      queryClient.clear();
      useCartStore.getState().setDrawerOpen(false);
      setMobileOpen(false);
      toast.success("Signed out successfully");
      window.location.assign("/");
    } catch {
      setIsLoggingOut(false);
      toast.error("Unable to sign out. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center">
          <BrandLogo />
        </div>

        {/* Desktop Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden h-full lg:flex lg:items-center lg:gap-1 xl:gap-2"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-full items-center px-3.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  active
                    ? "font-medium text-foreground"
                    : "font-normal text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="pixelmart-nav-indicator"
                    transition={MOTION_SPRING}
                    aria-hidden="true"
                    className="absolute inset-x-3.5 bottom-0 h-0.5 rounded-full bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <MarketplaceSearch
            variant="compact"
            dropdownAlign="right"
            className="hidden lg:block lg:w-52 xl:w-64"
          />
          <CartDrawer />
          <ThemeToggle />

          <Separator
            orientation="vertical"
            className="mx-0.5 hidden h-5 sm:block"
          />

          <div className="hidden items-center gap-2 sm:flex">
            {currentUser ? (
              <>
                <Link
                  href={dashboardHref}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-9 gap-1.5 rounded-md border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted",
                  )}
                >
                  <LayoutDashboard
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  Dashboard
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  className="h-9 gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  <span className="hidden md:inline">Logout</span>
                </Button>
              </>
            ) : isSessionPending ? (
              <div
                className="flex items-center gap-2"
                aria-hidden="true"
              >
                <span className="h-9 w-20 animate-pulse rounded-md bg-muted" />
                <span className="h-9 w-24 animate-pulse rounded-md bg-muted" />
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "lg" }),
                    "h-9 rounded-md px-3.5 text-sm font-medium text-foreground/85 hover:bg-muted hover:text-foreground",
                  )}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-2xs hover:bg-primary-hover",
                  )}
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <MobileNavDrawer
            open={mobileOpen}
            onOpenChange={setMobileOpen}
            navItems={PRIMARY_NAV_ITEMS}
            isRouteActive={isRouteActive}
            currentUser={currentUser}
            dashboardHref={dashboardHref}
            isLoggingOut={isLoggingOut}
            onLogout={handleLogout}
          />
        </div>
      </div>
    </header>
  );
}
