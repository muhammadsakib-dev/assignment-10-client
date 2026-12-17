"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, Loader2 } from "lucide-react";
import { type ChangeEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, apiFetch } from "@/lib/api";
import {
  ALLOWED_DIGITAL_FILE_ACCEPT,
  MAX_DIGITAL_FILE_BYTES,
  parseDelimitedList,
  type SellerProductFormValues,
  sellerProductSchema,
} from "@/lib/validations";
import {
  formatFileSize,
  getProductCategoryRef,
  type ProductCategoryRef,
  type SellerProductRecord,
} from "@/types";

interface EditProductSheetProps {
  product: SellerProductRecord | null;
  categories: ProductCategoryRef[];
  onOpenChange: (open: boolean) => void;
  onUpdated: () => void;
}

function toEditFormValues(
  product: SellerProductRecord | null,
  fallbackCategoryId: string,
): SellerProductFormValues {
  if (!product) {
    return {
      name: "",
      categoryId: fallbackCategoryId,
      shortDescription: "",
      fullDescription: "",
      thumbnail: "",
      previewImagesText: "",
      regularPrice: "",
      discountPrice: "",
      tagsText: "",
      fileType: "",
      fileSize: "",
    };
  }

  const categoryId =
    getProductCategoryRef(product)?._id ??
    (typeof product.categoryId === "string"
      ? product.categoryId
      : fallbackCategoryId);

  return {
    name: product.name,
    categoryId,
    shortDescription: product.shortDescription,
    fullDescription: product.fullDescription ?? product.shortDescription,
    thumbnail: product.thumbnail,
    previewImagesText: (product.previewImages ?? []).join(", "),
    regularPrice: String(product.regularPrice),
    discountPrice:
      typeof product.discountPrice === "number"
        ? String(product.discountPrice)
        : "",
    tagsText: (product.tags ?? []).join(", "),
    fileType: product.fileType,
    fileSize: formatFileSize(product.fileSize),
  };
}

export function EditProductSheet({
  product,
  categories,
  onOpenChange,
  onUpdated,
}: EditProductSheetProps) {
  const [replacementFile, setReplacementFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const fallbackCategoryId = categories[0]?._id ?? "";

  const {
    register,
    reset,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<SellerProductFormValues>({
    resolver: zodResolver(sellerProductSchema),
    defaultValues: toEditFormValues(product, fallbackCategoryId),
  });

  useEffect(() => {
    reset(toEditFormValues(product, fallbackCategoryId));
    setReplacementFile(null);
    setFileError(null);
  }, [product, fallbackCategoryId, reset]);

  const updateMutation = useMutation({
    mutationFn: async (values: SellerProductFormValues) => {
      if (!product) {
        throw new Error("No product selected");
      }

      const previewImages = parseDelimitedList(values.previewImagesText);
      const tags = parseDelimitedList(values.tagsText);

      if (replacementFile) {
        const formData = new FormData();
        formData.append("file", replacementFile);
        formData.append("name", values.name.trim());
        formData.append("categoryId", values.categoryId);
        formData.append("shortDescription", values.shortDescription.trim());
        formData.append("fullDescription", values.fullDescription.trim());
        formData.append("thumbnail", values.thumbnail.trim());
        formData.append("regularPrice", values.regularPrice.trim());
        formData.append("discountPrice", values.discountPrice.trim());
        formData.append("previewImages", JSON.stringify(previewImages));
        formData.append("tags", JSON.stringify(tags));
        if (values.fileType.trim()) {
          formData.append("fileType", values.fileType.trim().toUpperCase());
        }
        if (values.fileSize.trim()) {
          formData.append("fileSize", values.fileSize.trim());
        }

        return apiFetch(`/seller/products/${product._id}`, {
          method: "PATCH",
          body: formData,
        });
      }

      return apiFetch(`/seller/products/${product._id}`, {
        method: "PATCH",
        body: {
          name: values.name.trim(),
          categoryId: values.categoryId,
          shortDescription: values.shortDescription.trim(),
          fullDescription: values.fullDescription.trim(),
          thumbnail: values.thumbnail.trim(),
          previewImages,
          regularPrice: Number(values.regularPrice),
          discountPrice: values.discountPrice.trim()
            ? Number(values.discountPrice)
            : null,
          tags,
        },
      });
    },
    onSuccess: (res) => {
      toast.success(res.message ?? "Product updated successfully");
      onUpdated();
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not update product.",
      );
    },
  });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_DIGITAL_FILE_BYTES) {
      setFileError("Replacement file must not exceed 50 MB.");
      setReplacementFile(null);
      return;
    }
    setFileError(null);
    setReplacementFile(file);
    const ext = file.name.includes(".")
      ? (file.name.split(".").pop()?.toUpperCase() ?? "")
      : "";
    if (ext) setValue("fileType", ext);
    setValue("fileSize", formatFileSize(file.size));
  };

  return (
    <Sheet open={Boolean(product)} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-lg"
      >
        <SheetHeader className="border-b border-border px-5 py-4 pr-12">
          <SheetTitle className="font-heading text-base font-semibold">
            Edit Digital Product
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Update listing details, pricing, or upload a new package revision.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit((values) => updateMutation.mutate(values))}
          noValidate
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {product?.status === "approved" && (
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

            <div className="space-y-1">
              <Label htmlFor="edit-prod-name">Product Name</Label>
              <Input
                id="edit-prod-name"
                disabled={updateMutation.isPending}
                className="h-9 bg-card"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="edit-prod-cat">Category</Label>
              <NativeSelect
                id="edit-prod-cat"
                disabled={updateMutation.isPending}
                className="w-full [&_select]:h-9 [&_select]:bg-card"
                {...register("categoryId")}
              >
                {categories.map((cat) => (
                  <NativeSelectOption key={cat._id} value={cat._id}>
                    {cat.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="edit-prod-price">Regular Price ($)</Label>
                <Input
                  id="edit-prod-price"
                  type="number"
                  step="0.01"
                  disabled={updateMutation.isPending}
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
                  disabled={updateMutation.isPending}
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
                disabled={updateMutation.isPending}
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
                disabled={updateMutation.isPending}
                className="bg-card"
                {...register("fullDescription")}
              />
              {errors.fullDescription && (
                <p className="text-xs text-destructive">
                  {errors.fullDescription.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="edit-prod-thumb">Thumbnail URL</Label>
              <Input
                id="edit-prod-thumb"
                type="url"
                disabled={updateMutation.isPending}
                className="h-9 bg-card"
                {...register("thumbnail")}
              />
              {errors.thumbnail && (
                <p className="text-xs text-destructive">
                  {errors.thumbnail.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="edit-prod-tags">Tags (comma separated)</Label>
              <Input
                id="edit-prod-tags"
                disabled={updateMutation.isPending}
                className="h-9 bg-card"
                {...register("tagsText")}
              />
            </div>

            <div className="space-y-1.5 border-t border-border/70 pt-3">
              <Label htmlFor="edit-prod-file">
                Replace Deliverable File (Optional, max 50 MB)
              </Label>
              <Input
                id="edit-prod-file"
                type="file"
                accept={ALLOWED_DIGITAL_FILE_ACCEPT}
                disabled={updateMutation.isPending}
                onChange={handleFileChange}
                className="h-9 cursor-pointer bg-card text-xs"
              />
              {replacementFile && (
                <p className="font-mono text-[11px] text-primary">
                  New package: {replacementFile.name} (
                  {formatFileSize(replacementFile.size)})
                </p>
              )}
              {fileError && (
                <p className="text-xs text-destructive">{fileError}</p>
              )}
            </div>
          </div>

          <SheetFooter className="border-t border-border bg-surface-subtle/50 px-5 py-4">
            <div className="flex w-full gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={updateMutation.isPending}
                onClick={() => onOpenChange(false)}
                className="h-9 flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                className="h-9 flex-1 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                {updateMutation.isPending && (
                  <Loader2
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                Save Updates
              </Button>
            </div>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
