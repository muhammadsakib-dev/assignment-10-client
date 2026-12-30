import { formatDate } from "@/lib/07-formatters";
import type {
  AdminCategoryRef,
  AdminOrderRef,
  AdminProductRef,
  AdminUserRef,
} from "@/types";

export function formatAdminDate(
  dateInput?: string,
  includeTime = false,
): string {
  return formatDate(dateInput, { includeTime });
}

export function getUserRefInfo(ref?: string | AdminUserRef | null): {
  id: string;
  name: string;
  email: string;
  storeName?: string;
} {
  if (!ref) {
    return { id: "", name: "Unknown user", email: "—" };
  }
  if (typeof ref === "string") {
    return { id: ref, name: ref, email: "—" };
  }
  return {
    id: ref._id,
    name: ref.name || "Unknown user",
    email: ref.email || "—",
    storeName: ref.sellerApplication?.storeName,
  };
}

export function getCategoryRefName(
  ref?: string | AdminCategoryRef | null,
): string {
  if (!ref) return "Uncategorized";
  if (typeof ref === "string") return ref;
  return ref.name || "Uncategorized";
}

export function getProductRefInfo(ref?: string | AdminProductRef | null): {
  id: string;
  name: string;
  slug?: string;
  thumbnail?: string;
} {
  if (!ref) {
    return { id: "", name: "Deleted product" };
  }
  if (typeof ref === "string") {
    return { id: ref, name: ref };
  }
  return {
    id: ref._id,
    name: ref.name || "Untitled product",
    slug: ref.slug,
    thumbnail: ref.thumbnail,
  };
}

export function getOrderRefNumber(ref?: string | AdminOrderRef | null): string {
  if (!ref) return "—";
  if (typeof ref === "string") return ref;
  return ref.orderNumber || ref._id;
}
