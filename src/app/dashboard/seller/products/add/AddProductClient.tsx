"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FileArchive, Info, Loader2, Upload, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, apiFetch } from "@/lib/api";
import {
  ALLOWED_DIGITAL_FILE_ACCEPT,
  MAX_DIGITAL_FILE_BYTES,
  parseDelimitedList,
  type SellerProductFormValues,
  sellerProductSchema,
} from "@/lib/validations";
import { formatFileSize, type ProductCategoryRef } from "@/types";

interface AddProductClientProps {
  categories: ProductCategoryRef[];
}

export function AddProductClient({ categories }: AddProductClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<SellerProductFormValues>({
    resolver: zodResolver(sellerProductSchema),
    defaultValues: {
      name: "",
      categoryId: categories[0]?._id ?? "",
      shortDescription: "",
      fullDescription: "",
      thumbnail: "",
      previewImagesText: "",
      regularPrice: "",
      discountPrice: "",
      tagsText: "",
      fileType: "",
      fileSize: "",
    },
  });

  const thumbnailValue = watch("thumbnail");

  const createMutation = useMutation({
    mutationFn: async (values: SellerProductFormValues) => {
      if (!selectedFile) {
        throw new Error("Digital product file upload is required");
      }

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("name", values.name.trim());
      formData.append("categoryId", values.categoryId);
      formData.append("shortDescription", values.shortDescription.trim());
      formData.append("fullDescription", values.fullDescription.trim());
      formData.append("thumbnail", values.thumbnail.trim());
      formData.append("regularPrice", values.regularPrice.trim());

      if (values.discountPrice.trim()) {
        formData.append("discountPrice", values.discountPrice.trim());
      }
      if (values.fileType.trim()) {
        formData.append("fileType", values.fileType.trim().toUpperCase());
      }
      if (values.fileSize.trim()) {
        formData.append("fileSize", values.fileSize.trim());
      }

      const previewUrls = parseDelimitedList(values.previewImagesText);
      formData.append("previewImages", JSON.stringify(previewUrls));

      const tags = parseDelimitedList(values.tagsText);
      formData.append("tags", JSON.stringify(tags));

      return apiFetch("/seller/products", {
        method: "POST",
        body: formData,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["seller"] });
      toast.success("Product submitted! It is now Pending Admin approval.");
      router.push("/dashboard/seller/products");
      router.refresh();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not submit product.",
      );
    },
  });

  const handleFilePick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_DIGITAL_FILE_BYTES) {
      setFileError("File size must not exceed 50 MB.");
      setSelectedFile(null);
      return;
    }

    const ext = file.name.includes(".")
      ? (file.name.split(".").pop()?.toUpperCase() ?? "")
      : "";

    setFileError(null);
    setSelectedFile(file);
    if (ext) {
      setValue("fileType", ext, { shouldValidate: true });
    }
    setValue("fileSize", formatFileSize(file.size), { shouldValidate: true });
  };

  const onSubmit = (values: SellerProductFormValues) => {
    if (!selectedFile) {
      setFileError("Please select your digital product archive or file.");
      toast.error("Please upload your digital product file.");
      return;
    }
    createMutation.mutate(values);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            Publish New Digital Product
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            New submissions are saved with Pending status and go live after
            Admin approval.
          </p>
        </div>

        <Link
          href="/dashboard/seller/products"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "h-9 gap-1.5 text-xs",
          })}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to My Products
        </Link>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-surface-subtle/60 px-4 py-3 text-xs text-muted-foreground">
        <Info
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <span>
          Uploaded deliverable files are stored in private server storage and
          never exposed publicly—only verified buyers receive download access.
        </span>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit, () =>
          toast.error("Please fix the highlighted fields before submitting."),
        )}
        noValidate
        className="space-y-6 rounded-lg border border-border bg-card p-6"
      >
        {/* Basic Details */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prod-name">Product Name</Label>
            <Input
              id="prod-name"
              placeholder="e.g. Atelier SaaS Design System"
              disabled={createMutation.isPending}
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
              disabled={createMutation.isPending}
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
            disabled={createMutation.isPending}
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
            disabled={createMutation.isPending}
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

        {/* Pricing & Tags */}
        <div className="grid grid-cols-1 gap-4 border-t border-border/70 pt-5 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="prod-price">Regular Price (USD)</Label>
            <Input
              id="prod-price"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="49.00"
              disabled={createMutation.isPending}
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
              disabled={createMutation.isPending}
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
              disabled={createMutation.isPending}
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

        {/* Media URLs */}
        <div className="grid grid-cols-1 gap-4 border-t border-border/70 pt-5 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prod-thumb">Thumbnail Image URL</Label>
            <Input
              id="prod-thumb"
              type="url"
              placeholder="https://images.unsplash.com/..."
              disabled={createMutation.isPending}
              aria-invalid={Boolean(errors.thumbnail)}
              className="h-10 bg-card"
              {...register("thumbnail")}
            />
            {errors.thumbnail && (
              <p className="text-xs text-destructive">
                {errors.thumbnail.message}
              </p>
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
              disabled={createMutation.isPending}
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

        {/* Private File Upload & Specs */}
        <div className="space-y-4 border-t border-border/70 pt-5">
          <div className="space-y-2">
            <Label htmlFor="prod-file-upload">
              Digital Product Package (Max 50 MB)
            </Label>
            <input
              ref={fileInputRef}
              id="prod-file-upload"
              type="file"
              accept={ALLOWED_DIGITAL_FILE_ACCEPT}
              disabled={createMutation.isPending}
              onChange={handleFilePick}
              className="sr-only"
            />

            {selectedFile ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-subtle/60 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FileArchive
                    className="size-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {selectedFile.name}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove selected file"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ) : (
              <label
                htmlFor="prod-file-upload"
                className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-input bg-surface-subtle/40 px-4 py-6 text-center transition-colors hover:border-primary/50 hover:bg-muted"
              >
                <Upload className="size-5 text-primary" aria-hidden="true" />
                <span className="text-sm font-medium text-foreground">
                  Choose digital product archive or file
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  ZIP, PDF, FIG, SVG, PSD, EPUB, JSON, Images · Up to 50 MB
                </span>
              </label>
            )}
            {fileError && (
              <p className="text-xs text-destructive">{fileError}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prod-filetype">File Type</Label>
              <Input
                id="prod-filetype"
                placeholder="Auto-detected (e.g. ZIP, PDF)"
                disabled={createMutation.isPending}
                className="h-10 bg-card font-mono uppercase"
                {...register("fileType")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-filesize">File Size</Label>
              <Input
                id="prod-filesize"
                placeholder="Auto-detected (e.g. 24.5 MB)"
                disabled={createMutation.isPending}
                className="h-10 bg-card font-mono"
                {...register("fileSize")}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border/70 pt-5">
          <Link
            href="/dashboard/seller/products"
            className={buttonVariants({
              variant: "outline",
              className: "h-10",
            })}
          >
            Cancel
          </Link>
          <Button
            type="submit"
            size="lg"
            disabled={createMutation.isPending}
            className="h-10 gap-2 bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            {createMutation.isPending && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            Submit Product for Approval
          </Button>
        </div>
      </form>
    </div>
  );
}
