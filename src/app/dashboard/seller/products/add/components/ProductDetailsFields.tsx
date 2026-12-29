"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { SellerProductFormValues } from "@/lib/06-validations";
import type { ProductCategoryRef } from "@/types";

interface ProductDetailsFieldsProps {
  categories: ProductCategoryRef[];
  register: UseFormRegister<SellerProductFormValues>;
  errors: FieldErrors<SellerProductFormValues>;
  disabled: boolean;
}

export function ProductDetailsFields({
  categories,
  register,
  errors,
  disabled,
}: ProductDetailsFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prod-name">Product Name</Label>
          <Input
            id="prod-name"
            placeholder="e.g. Atelier SaaS Design System"
            disabled={disabled}
            aria-invalid={Boolean(errors.name)}
            className="h-10 bg-card"
            {...register("name")}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prod-category">Category</Label>
          <NativeSelect
            id="prod-category"
            disabled={disabled}
            aria-invalid={Boolean(errors.categoryId)}
            className="w-full [&_select]:h-10 [&_select]:bg-card"
            {...register("categoryId")}
          >
            {categories.length === 0 ? (
              <NativeSelectOption value="">
                No active categories available
              </NativeSelectOption>
            ) : (
              categories.map((cat) => (
                <NativeSelectOption key={cat._id} value={cat._id}>
                  {cat.name}
                </NativeSelectOption>
              ))
            )}
          </NativeSelect>
          {errors.categoryId && (
            <p className="text-xs text-destructive">
              {errors.categoryId.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prod-short">Short Description</Label>
        <Input
          id="prod-short"
          placeholder="Concise 1-2 line summary displayed on catalog cards..."
          disabled={disabled}
          aria-invalid={Boolean(errors.shortDescription)}
          className="h-10 bg-card"
          {...register("shortDescription")}
        />
        {errors.shortDescription && (
          <p className="text-xs text-destructive">
            {errors.shortDescription.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prod-full">Full Description</Label>
        <Textarea
          id="prod-full"
          rows={5}
          placeholder="Explain included files, compatibility, token architecture, licensing, and usage details..."
          disabled={disabled}
          aria-invalid={Boolean(errors.fullDescription)}
          className="bg-card"
          {...register("fullDescription")}
        />
        {errors.fullDescription && (
          <p className="text-xs text-destructive">
            {errors.fullDescription.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 border-t border-border/70 pt-5 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="prod-price">Regular Price (USD)</Label>
          <Input
            id="prod-price"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="49.00"
            disabled={disabled}
            aria-invalid={Boolean(errors.regularPrice)}
            className="h-10 bg-card tabular-nums"
            {...register("regularPrice")}
          />
          {errors.regularPrice && (
            <p className="text-xs text-destructive">
              {errors.regularPrice.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prod-discount">Discount Price (Optional)</Label>
          <Input
            id="prod-discount"
            type="number"
            step="0.01"
            min="0"
            placeholder="35.00"
            disabled={disabled}
            aria-invalid={Boolean(errors.discountPrice)}
            className="h-10 bg-card tabular-nums"
            {...register("discountPrice")}
          />
          {errors.discountPrice && (
            <p className="text-xs text-destructive">
              {errors.discountPrice.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prod-tags">Tags (comma separated)</Label>
          <Input
            id="prod-tags"
            placeholder="figma, saas, ui-kit"
            disabled={disabled}
            aria-invalid={Boolean(errors.tagsText)}
            className="h-10 bg-card"
            {...register("tagsText")}
          />
          {errors.tagsText && (
            <p className="text-xs text-destructive">
              {errors.tagsText.message}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
