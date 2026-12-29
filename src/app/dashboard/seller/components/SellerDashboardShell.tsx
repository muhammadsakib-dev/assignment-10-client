"use client";

import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Star,
  TrendingUp,
  UserCircle,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";
import { type DashboardNavItem, DashboardShell } from "@/components/dashboard";
import type { SessionUser } from "@/types";

const SELLER_NAV_ITEMS: readonly DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/seller",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "My Products",
    href: "/dashboard/seller/products",
    icon: Package,
    exact: true,
  },
  {
    label: "Add Product",
    href: "/dashboard/seller/products/add",
    icon: PlusCircle,
  },
  {
    label: "Sales",
    href: "/dashboard/seller/sales",
    icon: TrendingUp,
  },
  {
    label: "Earnings",
    href: "/dashboard/seller/earnings",
    icon: Wallet,
  },
  {
    label: "Reviews",
    href: "/dashboard/seller/reviews",
    icon: Star,
  },
  {
    label: "Profile & Verification",
    href: "/dashboard/seller/profile",
    icon: UserCircle,
  },
];

interface SellerDashboardShellProps {
  user: SessionUser;
  children: ReactNode;
}

export function SellerDashboardShell({
  user,
  children,
}: SellerDashboardShellProps) {
  return (
    <DashboardShell
      roleLabel="Seller"
      user={user}
      profileHref="/dashboard/seller/profile"
      navItems={SELLER_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  );
}
