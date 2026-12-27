import type { Metadata } from "next";
import { NotFoundView } from "@/components/shared";

export const metadata: Metadata = {
  title: "404 — Page Not Found | PixelMart",
  description:
    "The page or digital asset you requested could not be found on PixelMart.",
};

export default function NotFound() {
  return <NotFoundView />;
}
