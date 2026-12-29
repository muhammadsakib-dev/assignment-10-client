"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Store } from "lucide-react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { RegisterFormValues } from "@/lib/06-validations";

interface RegisterSellerFieldsProps {
  enabled: boolean;
  onToggle: (checked: boolean) => void;
  register: UseFormRegister<RegisterFormValues>;
  errors: FieldErrors<RegisterFormValues>;
  disabled?: boolean;
}

export function RegisterSellerFields({
  enabled,
  onToggle,
  register,
  errors,
  disabled = false,
}: RegisterSellerFieldsProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="rounded-lg border border-border bg-surface-subtle/60 px-3 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-primary">
            <Store className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <Label
              htmlFor="register-become-seller"
              className="cursor-pointer font-heading text-xs font-semibold text-foreground sm:text-sm"
            >
              Sign up to become a Seller
            </Label>
            <p className="truncate text-[11px] text-muted-foreground">
              Include portfolio link — requires Admin approval
            </p>
          </div>
        </div>

        <Switch
          id="register-become-seller"
          checked={enabled}
          onCheckedChange={onToggle}
          disabled={disabled}
          aria-label="Sign up to become a Seller"
        />
      </div>

      <AnimatePresence initial={false}>
        {enabled && (
          <motion.div
            initial={{
              opacity: 0,
              height: prefersReducedMotion ? "auto" : 0,
            }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{
              opacity: 0,
              height: prefersReducedMotion ? "auto" : 0,
            }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 space-y-2.5 border-t border-border/70 pt-2.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label
                    htmlFor="register-store-name"
                    className="text-xs font-medium"
                  >
                    Store / Studio Name
                  </Label>
                  <Input
                    id="register-store-name"
                    type="text"
                    placeholder="e.g. Studio North"
                    aria-invalid={Boolean(errors.storeName)}
                    disabled={disabled}
                    className="h-8 bg-card text-xs"
                    {...register("storeName")}
                  />
                  {errors.storeName && (
                    <p className="text-[11px] text-destructive">
                      {errors.storeName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label
                    htmlFor="register-portfolio-url"
                    className="text-xs font-medium"
                  >
                    Portfolio URL <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="register-portfolio-url"
                    type="url"
                    placeholder="https://yourportfolio.com"
                    aria-invalid={Boolean(errors.portfolioUrl)}
                    disabled={disabled}
                    className="h-8 bg-card text-xs"
                    {...register("portfolioUrl")}
                  />
                  {errors.portfolioUrl && (
                    <p className="text-[11px] text-destructive">
                      {errors.portfolioUrl.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <Label
                  htmlFor="register-store-description"
                  className="text-xs font-medium"
                >
                  Store Description
                </Label>
                <Input
                  id="register-store-description"
                  type="text"
                  placeholder="Describe the digital products you plan to sell..."
                  aria-invalid={Boolean(errors.storeDescription)}
                  disabled={disabled}
                  className="h-8 bg-card text-xs"
                  {...register("storeDescription")}
                />
                {errors.storeDescription && (
                  <p className="text-[11px] text-destructive">
                    {errors.storeDescription.message}
                  </p>
                )}
              </div>

              <p className="text-[11px] text-muted-foreground">
                Pending Admin approval unlocks your Seller Dashboard.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
