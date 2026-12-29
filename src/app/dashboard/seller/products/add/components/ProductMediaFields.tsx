"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { ImageUploadField } from "@/components/shared";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SellerProductFormValues } from "@/lib/06-validations";

interface ProductMediaFieldsProps {
  register: UseFormRegister<SellerProductFormValues>;
  errors: FieldErrors<SellerProductFormValues>;
  thumbnailValue: string;
  onThumbnailChange: (url: string) => void;
  onThumbnailUploadingChange?: (uploading: boolean) => void;
  disabled: boolean;
}

export function ProductMediaFields({
  register,
  errors,
  thumbnailValue,
  onThumbnailChange,
  onThumbnailUploadingChange,
  disabled,
}: ProductMediaFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-border/70 pt-5 md:grid-cols-2">
      <ImageUploadField
        idPrefix="prod-thumb"
        label="Product Thumbnail"
        value={thumbnailValue}
        onChange={onThumbnailChange}
        onUploadingChange={onThumbnailUploadingChange}
        error={errors.thumbnail?.message}
        disabled={disabled}
      />

      <div className="space-y-1.5">
        <Label htmlFor="prod-previews">
          Preview Image URLs (Optional, comma or line separated)
        </Label>
        <Textarea
          id="prod-previews"
          rows={3}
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
