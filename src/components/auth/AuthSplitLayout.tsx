"use client";

import { cn } from "cn";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Download, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandLogo, ThemeToggle } from "@/components/shared";

interface AuthSplitLayoutProps {
  children: ReactNode;
}

const SHOWCASE_PHOTOS = {
  login: {
    src: "/images/auth-editorial.jpg",
    alt: "Sunlit architectural creative studio desk with digital wireframe preview",
  },
  register: {
    src: "/images/auth-register-editorial.jpg",
    alt: "Sunlit creator workbench with design grid sketchbook and minimalist digital workspace",
  },
} as const;

const STUDIO_HIGHLIGHTS = [
  { icon: ShieldCheck, label: "Admin-reviewed digital catalog" },
  { icon: Download, label: "Instant encrypted file delivery" },
  { icon: CheckCircle2, label: "90% creator revenue share" },
] as const;

const SHOWCASE_COPY = {
  login: {
    eyebrow: "PixelMart Marketplace",
    title: "Digital craftsmanship, built by independent creators.",
    description:
      "Sign in to access your purchased UI kits, Next.js templates, encrypted downloads, and creator workspace.",
  },
  register: {
    eyebrow: "Join PixelMart",
    title: "Collect, build, and ship faster with curated assets.",
    description:
      "Create your free account to unlock verified digital products, instant downloads, and community reviews.",
  },
  recovery: {
    eyebrow: "Account Recovery",
    title: "Securely restore access to your PixelMart account.",
    description:
      "Buyers and approved Sellers can reset forgotten credentials using a single-use 15-minute reset link.",
  },
} as const;

const PANEL_MOTION_CLASSES =
  "lg:transition-transform lg:duration-700 lg:ease-[cubic-bezier(0.22,1,0.36,1)] lg:will-change-transform motion-reduce:transition-none";

export function AuthSplitLayout({ children }: AuthSplitLayoutProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const isRegister = pathname.startsWith("/register");
  const isRecovery =
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");
  const mode = isRegister ? "register" : isRecovery ? "recovery" : "login";
  const copy = SHOWCASE_COPY[mode];

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-background lg:grid lg:grid-cols-2">
      {/* Editorial Studio Image Panel: Left on /login -> Slides to Right on /register */}
      <aside
        aria-label="PixelMart Studio Showcase"
        className={cn(
          "relative z-20 hidden overflow-hidden bg-surface-subtle lg:sticky lg:top-0 lg:col-start-1 lg:row-start-1 lg:flex lg:h-screen lg:flex-col lg:justify-end lg:shadow-[0_0_48px_rgba(0,0,0,0.14)]",
          PANEL_MOTION_CLASSES,
          isRegister
            ? "lg:translate-x-full lg:border-l lg:border-border"
            : "lg:translate-x-0 lg:border-r lg:border-border",
        )}
      >
        <div
          aria-hidden={isRegister}
          className={cn(
            "absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transition-none",
            isRegister
              ? "scale-[1.07] -translate-x-3 opacity-0 motion-reduce:scale-100 motion-reduce:translate-x-0"
              : "scale-[1.03] translate-x-0 opacity-100 motion-reduce:scale-100",
          )}
        >
          <Image
            src={SHOWCASE_PHOTOS.login.src}
            alt={SHOWCASE_PHOTOS.login.alt}
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
        </div>

        <div
          aria-hidden={!isRegister}
          className={cn(
            "absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transition-none",
            isRegister
              ? "scale-[1.03] translate-x-0 opacity-100 motion-reduce:scale-100"
              : "scale-[1.07] translate-x-3 opacity-0 motion-reduce:scale-100 motion-reduce:translate-x-0",
          )}
        >
          <Image
            src={SHOWCASE_PHOTOS.register.src}
            alt={SHOWCASE_PHOTOS.register.alt}
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10"
        />

        <div className="relative z-10 p-10 xl:p-14">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={{
                opacity: 0,
                x: prefersReducedMotion ? 0 : isRegister ? -16 : 16,
              }}
              animate={{ opacity: 1, x: 0 }}
              exit={{
                opacity: 0,
                x: prefersReducedMotion ? 0 : isRegister ? 16 : -16,
              }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-white/80">
                {copy.eyebrow}
              </p>
              <h2 className="mt-2 max-w-md font-heading text-2xl font-semibold leading-snug tracking-[-0.02em] text-white xl:text-3xl">
                {copy.title}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
                {copy.description}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-white/20 pt-5">
            {STUDIO_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="inline-flex items-center gap-2 text-xs font-medium text-white/90"
                >
                  <Icon className="size-3.5 text-white" aria-hidden="true" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Form Shell Column: Right on /login -> Slides to Left on /register */}
      <div
        className={cn(
          "relative z-10 flex min-h-screen flex-col justify-between bg-background px-5 py-4 sm:px-10 sm:py-5 lg:col-start-2 lg:row-start-1 lg:px-12",
          PANEL_MOTION_CLASSES,
          isRegister ? "lg:-translate-x-full" : "lg:translate-x-0",
        )}
      >
        <header className="flex items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Marketplace</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main
          className={cn(
            "mx-auto flex w-full flex-1 flex-col justify-center",
            isRegister ? "max-w-[460px] py-3 sm:py-4" : "max-w-[420px] py-8",
          )}
        >
          {children}
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
          <span>PixelMart — Digital Product Marketplace</span>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Terms
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
