"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SellerProductFormValues } from "@/lib/validations";

interface ProductMediaFieldsProps {
  register: UseFormRegister<SellerProductFormValues>;
  errors: FieldErrors<SellerProductFormValues>;
  thumbnailValue: string;
  disabled: boolean;
}

export function ProductMediaFields({
  register,
  errors,
  thumbnailValue,
  disabled,
}: ProductMediaFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-border/70 pt-5 md:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="prod-thumb">Thumbnail Image URL</Label>
        <Input
          id="prod-thumb"
          type="url"
          placeholder="https://images.unsplash.com/..."
          disabled={disabled}
          aria-invalid={Boolean(errors.thumbnail)}
          className="h-10 bg-card"
          {...register("thumbnail")}
        />
        {errors.thumbnail && (
          <p className="text-xs text-destructive">{errors.thumbnail.message}</p>
        )}
        {thumbnailValue && (
          <p className="truncate font-mono text-[11px] text-muted-foreground">
            Preview URL set
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prod-previews">
          Preview Image URLs (Optional, comma or line separated)
        </Label>
        <Textarea
          id="prod-previews"
          rows={2}
          placeholder="https://example.com/preview-1.jpg, https://example.com/preview-2.jpg"
          disabled={disabled}
          aria-invalid={Boolean(errors.previewImagesText)}
          className="bg-card text-xs"
          {...register("previewImagesText")}
        />
        {errors.previewImagesText && (
          <p className="text-xs text-destructive">
            {errors.previewImagesText.message}
          </p>
        )}
      </div>
    </div>
  );
}
