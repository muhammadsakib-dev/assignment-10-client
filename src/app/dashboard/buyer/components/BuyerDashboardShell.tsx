"use client";

import {
  Heart,
  LayoutDashboard,
  ShoppingBag,
  Star,
  UserCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import { type DashboardNavItem, DashboardShell } from "@/components/dashboard";
import type { SessionUser } from "@/types";

const BUYER_NAV_ITEMS: readonly DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/buyer",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "My Purchases",
    href: "/dashboard/buyer/purchases",
    icon: ShoppingBag,
  },
  {
    label: "My Reviews",
    href: "/dashboard/buyer/reviews",
    icon: Star,
  },
  {
    label: "Saved Wishlist",
    href: "/dashboard/buyer/wishlist",
    icon: Heart,
  },
  {
    label: "Profile & Settings",
    href: "/dashboard/buyer/profile",
    icon: UserCircle,
  },
];

interface BuyerDashboardShellProps {
  user: SessionUser;
  children: ReactNode;
}

export function BuyerDashboardShell({
  user,
  children,
}: BuyerDashboardShellProps) {
  return (
    <DashboardShell
      roleLabel="Buyer"
      user={user}
      profileHref="/dashboard/buyer/profile"
      navItems={BUYER_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  );
}
