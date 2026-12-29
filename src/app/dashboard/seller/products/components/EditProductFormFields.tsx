"use client";

import { AlertTriangle } from "lucide-react";
import type { ChangeEvent } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { ImageUploadField } from "@/components/shared";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import {
  ALLOWED_DIGITAL_FILE_ACCEPT,
  type SellerProductFormValues,
} from "@/lib/06-validations";
import {
  formatFileSize,
  type ProductCategoryRef,
  type SellerProductStatus,
} from "@/types";

interface EditProductFormFieldsProps {
  productId: string | null;
  productStatus?: SellerProductStatus;
  requiresFileUpload: boolean;
  categories: ProductCategoryRef[];
  register: UseFormRegister<SellerProductFormValues>;
  errors: FieldErrors<SellerProductFormValues>;
  thumbnailValue: string;
  onThumbnailChange: (url: string) => void;
  onThumbnailUploadingChange?: (uploading: boolean) => void;
  disabled: boolean;
  replacementFile: File | null;
  fileError: string | null;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function EditProductFormFields({
  productId,
  productStatus,
  requiresFileUpload,
  categories,
  register,
  errors,
  thumbnailValue,
  onThumbnailChange,
  onThumbnailUploadingChange,
  disabled,
  replacementFile,
  fileError,
  onFileChange,
}: EditProductFormFieldsProps) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
      {productStatus === "approved" && (
        <div className="flex items-start gap-2.5 rounded-md border border-warning/30 bg-warning-subtle px-3 py-2.5 text-xs text-foreground">
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <span>
            Updating storefront-visible fields returns this listing to{" "}
            <strong>Pending</strong> status for Admin re-approval.
          </span>
        </div>
      )}

      {requiresFileUpload && (
        <div className="flex items-start gap-2.5 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-foreground">
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <span>
            The previously rejected deliverable file was deleted from private
            storage. Upload a new digital product file below to resubmit for
            Admin review.
          </span>
        </div>
      )}

      <div className="space-y-1">
        <Label htmlFor="edit-prod-name">Product Name</Label>
        <Input
          id="edit-prod-name"
          disabled={disabled}
          className="h-9 bg-card"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-xs text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <Label htmlFor="edit-prod-cat">Category</Label>
        <NativeSelect
          id="edit-prod-cat"
          disabled={disabled}
          className="w-full [&_select]:h-9 [&_select]:bg-card"
          {...register("categoryId")}
        >
          {categories.map((cat) => (
            <NativeSelectOption key={cat._id} value={cat._id}>
              {cat.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        {errors.categoryId && (
          <p className="text-xs text-destructive">
            {errors.categoryId.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="edit-prod-price">Regular Price ($)</Label>
          <Input
            id="edit-prod-price"
            type="number"
            step="0.01"
            disabled={disabled}
            className="h-9 bg-card tabular-nums"
            {...register("regularPrice")}
          />
          {errors.regularPrice && (
            <p className="text-xs text-destructive">
              {errors.regularPrice.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="edit-prod-discount">Discount Price ($)</Label>
          <Input
            id="edit-prod-discount"
            type="number"
            step="0.01"
            disabled={disabled}
            placeholder="Clear if none"
            className="h-9 bg-card tabular-nums"
            {...register("discountPrice")}
          />
          {errors.discountPrice && (
            <p className="text-xs text-destructive">
              {errors.discountPrice.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="edit-prod-short">Short Description</Label>
        <Input
          id="edit-prod-short"
          disabled={disabled}
          className="h-9 bg-card"
          {...register("shortDescription")}
        />
        {errors.shortDescription && (
          <p className="text-xs text-destructive">
            {errors.shortDescription.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <Label htmlFor="edit-prod-full">Full Description</Label>
        <Textarea
          id="edit-prod-full"
          rows={4}
          disabled={disabled}
          className="bg-card"
          {...register("fullDescription")}
        />
        {errors.fullDescription && (
          <p className="text-xs text-destructive">
            {errors.fullDescription.message}
          </p>
        )}
      </div>

      <ImageUploadField
        idPrefix="edit-prod-thumb"
        label="Product Thumbnail"
        value={thumbnailValue}
        onChange={onThumbnailChange}
        onUploadingChange={onThumbnailUploadingChange}
        error={errors.thumbnail?.message}
        disabled={disabled}
        resetKey={productId}
        compact
      />

      <div className="space-y-1">
        <Label htmlFor="edit-prod-previews">
          Preview Image URLs (comma or newline separated, optional)
        </Label>
        <Textarea
          id="edit-prod-previews"
          rows={2}
          disabled={disabled}
          placeholder="https://example.com/preview-1.png, https://example.com/preview-2.png"
          className="bg-card"
          {...register("previewImagesText")}
        />
        {errors.previewImagesText && (
          <p className="text-xs text-destructive">
            {errors.previewImagesText.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <Label htmlFor="edit-prod-tags">Tags (comma separated)</Label>
        <Input
          id="edit-prod-tags"
          disabled={disabled}
          className="h-9 bg-card"
          {...register("tagsText")}
        />
        {errors.tagsText && (
          <p className="text-xs text-destructive">{errors.tagsText.message}</p>
        )}
      </div>

      <div className="space-y-1.5 border-t border-border/70 pt-3">
        <Label htmlFor="edit-prod-file">
          {requiresFileUpload
            ? "Upload New Deliverable File (Required, max 50 MB)"
            : "Replace Deliverable File (Optional, max 50 MB)"}
        </Label>
        <Input
          id="edit-prod-file"
          type="file"
          accept={ALLOWED_DIGITAL_FILE_ACCEPT}
          disabled={disabled}
          onChange={onFileChange}
          className="h-9 cursor-pointer bg-card text-xs"
        />
        {replacementFile && (
          <p className="font-mono text-[11px] text-primary">
            New package: {replacementFile.name} (
            {formatFileSize(replacementFile.size)})
          </p>
        )}
        {fileError && <p className="text-xs text-destructive">{fileError}</p>}
      </div>
    </div>
  );
}
