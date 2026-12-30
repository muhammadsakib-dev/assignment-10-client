"use client";

import { Clock, Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandLogo";

const MARKETPLACE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-a-seller" },
] as const;

const COMPANY_LINKS = [
  { label: "About PixelMart", href: "/about" },
  { label: "Contact Support", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
] as const;

export function Footer() {
  const pathname = usePathname();

  const hideFooter =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/dashboard");
  if (hideFooter) {
    return null;
  }

  return (
    <footer className="border-t border-border bg-surface-subtle/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:py-16">
          {/* Brand, Description & Social Links */}
          <div className="lg:col-span-4">
            <BrandLogo />
            <p className="mt-3.5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              A curated multi-vendor marketplace for website templates, UI kits,
              source code packages, and original digital creative assets.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow PixelMart on X"
                className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span className="sr-only">Follow PixelMart on X</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PixelMart on GitHub"
                className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span className="sr-only">PixelMart on GitHub</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                </svg>
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PixelMart on LinkedIn"
                className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span className="sr-only">PixelMart on LinkedIn</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Marketplace Navigation */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-foreground">
              Marketplace
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {MARKETPLACE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-foreground">
              Company &amp; Legal
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {COMPANY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-foreground">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <Mail
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <a
                  href="mailto:support@pixelmart.dev"
                  className="transition-colors hover:text-foreground"
                >
                  support@pixelmart.dev
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>Dhaka, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>Sun &ndash; Thu, 9:00 AM &ndash; 6:00 PM (BST)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/80 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; 2026 PixelMart. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
