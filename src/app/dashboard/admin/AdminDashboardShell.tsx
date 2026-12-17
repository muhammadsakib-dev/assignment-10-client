"use client";

import {
  CreditCard,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Star,
  Store,
  UserCircle,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { type DashboardNavItem, DashboardShell } from "@/components/dashboard";
import type { SessionUser } from "@/types";

const ADMIN_NAV_ITEMS: readonly DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "User Management",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    label: "Sellers & Applications",
    href: "/dashboard/admin/sellers",
    icon: Store,
  },
  {
    label: "Product Management",
    href: "/dashboard/admin/products",
    icon: Package,
  },
  {
    label: "Order Management",
    href: "/dashboard/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Payment Management",
    href: "/dashboard/admin/payments",
    icon: CreditCard,
  },
  {
    label: "Review Management",
    href: "/dashboard/admin/reviews",
    icon: Star,
  },
  {
    label: "Admin Profile",
    href: "/dashboard/admin/profile",
    icon: UserCircle,
  },
];

interface AdminDashboardShellProps {
  user: SessionUser;
  children: ReactNode;
}

export function AdminDashboardShell({
  user,
  children,
}: AdminDashboardShellProps) {
  return (
    <DashboardShell
      roleLabel="Admin"
      user={user}
      profileHref="/dashboard/admin/profile"
      navItems={ADMIN_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  );
}
