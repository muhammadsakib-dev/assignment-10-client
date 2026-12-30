"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { type ChangeEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import { uploadDigitalAssetDirect } from "@/lib/03-api/direct-upload";
import {
  MAX_DIGITAL_FILE_BYTES,
  parseDelimitedList,
  type SellerProductFormValues,
  sellerProductSchema,
} from "@/lib/06-validations";
import {
  formatFileSize,
  getProductCategoryRef,
  type ProductCategoryRef,
  type SellerProductRecord,
} from "@/types";
import { EditProductFormFields } from "./EditProductFormFields";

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
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isThumbnailUploading, setIsThumbnailUploading] = useState(false);
  const requiresFileUpload = product?.hasDeliverableFile === false;

  const fallbackCategoryId = categories[0]?._id ?? "";

  const {
    register,
    reset,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<SellerProductFormValues>({
    resolver: zodResolver(sellerProductSchema),
    defaultValues: toEditFormValues(product, fallbackCategoryId),
  });

  const thumbnailValue = watch("thumbnail");

  useEffect(() => {
    reset(toEditFormValues(product, fallbackCategoryId));
    setReplacementFile(null);
    setFileError(null);
    setUploadProgress(null);
  }, [product, fallbackCategoryId, reset]);

  const updateMutation = useMutation({
    mutationFn: async (values: SellerProductFormValues) => {
      if (!product) {
        throw new Error("No product selected");
      }

      const previewImages = parseDelimitedList(values.previewImagesText);
      const tags = parseDelimitedList(values.tagsText);

      let directUploadFields: {
        uploadToken?: string;
        uploadedFileId?: string;
        fileType?: string;
        fileSize?: string;
      } = {};

      if (replacementFile) {
        const { uploadToken, uploadedFileId } = await uploadDigitalAssetDirect(
          replacementFile,
          {
            productId: product._id,
            onProgress: setUploadProgress,
          },
        );
        directUploadFields = {
          uploadToken,
          uploadedFileId,
          ...(values.fileType.trim()
            ? { fileType: values.fileType.trim().toUpperCase() }
            : {}),
          ...(values.fileSize.trim()
            ? { fileSize: values.fileSize.trim() }
            : {}),
        };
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
          ...directUploadFields,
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
          : err instanceof Error
            ? err.message
            : "Could not update product.",
      );
    },
    onSettled: () => {
      setUploadProgress(null);
    },
  });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const ext = file.name.includes(".")
      ? (file.name.split(".").pop()?.toLowerCase() ?? "")
      : "";

    if (file.size === 0) {
      setFileError("Replacement file cannot be empty.");
      setReplacementFile(null);
      event.target.value = "";
      return;
    }

    if (file.size > MAX_DIGITAL_FILE_BYTES) {
      setFileError("Replacement file must not exceed 50 MB.");
      setReplacementFile(null);
      event.target.value = "";
      return;
    }

    if (ext === "svg" && file.size > 2 * 1024 * 1024) {
      setFileError(
        "SVG assets must be 2 MB or smaller (package larger bundles as .zip).",
      );
      setReplacementFile(null);
      event.target.value = "";
      return;
    }

    if (ext === "json" && file.size > 5 * 1024 * 1024) {
      setFileError(
        "JSON assets must be 5 MB or smaller (package larger bundles as .zip).",
      );
      setReplacementFile(null);
      event.target.value = "";
      return;
    }

    setFileError(null);
    setReplacementFile(file);
    if (ext) setValue("fileType", ext.toUpperCase());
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
          onSubmit={handleSubmit(
            (values) => {
              if (requiresFileUpload && !replacementFile) {
                const msg =
                  "Please upload a new digital product file — the previously rejected file was deleted from storage.";
                setFileError(msg);
                toast.error(msg);
                return;
              }
              updateMutation.mutate(values);
            },
            () =>
              toast.error(
                "Please fix the highlighted product fields before saving.",
              ),
          )}
          noValidate
          className="flex flex-1 flex-col overflow-hidden"
        >
          <EditProductFormFields
            productId={product?._id ?? null}
            productStatus={product?.status}
            requiresFileUpload={requiresFileUpload}
            categories={categories}
            register={register}
            errors={errors}
            thumbnailValue={thumbnailValue}
            onThumbnailChange={(url) =>
              setValue("thumbnail", url, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            onThumbnailUploadingChange={setIsThumbnailUploading}
            disabled={updateMutation.isPending}
            replacementFile={replacementFile}
            fileError={fileError}
            onFileChange={handleFileChange}
          />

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
                disabled={updateMutation.isPending || isThumbnailUploading}
                className="h-9 flex-1 gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                {updateMutation.isPending && (
                  <Loader2
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                {updateMutation.isPending
                  ? uploadProgress !== null && uploadProgress < 100
                    ? `Uploading (${uploadProgress}%)...`
                    : "Saving..."
                  : "Save Updates"}
              </Button>
            </div>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
