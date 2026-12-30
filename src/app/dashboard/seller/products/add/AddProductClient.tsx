"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Info, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { DashboardRefreshButton } from "@/components/dashboard";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import {
  MAX_DIGITAL_FILE_BYTES,
  parseDelimitedList,
  type SellerProductFormValues,
  sellerProductSchema,
} from "@/lib/06-validations";
import { formatFileSize, type ProductCategoryRef } from "@/types";
import {
  DigitalFileDropzone,
  ProductDetailsFields,
  ProductMediaFields,
} from "./components";

interface AddProductClientProps {
  categories: ProductCategoryRef[];
}

export function AddProductClient({ categories }: AddProductClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isThumbnailUploading, setIsThumbnailUploading] = useState(false);

  const {
    data: liveCategories = categories,
    isFetching: isFetchingCategories,
  } = useQuery({
    queryKey: ["seller", "categories"],
    queryFn: async () => {
      const res = await apiFetch<ProductCategoryRef[]>("/categories");
      return res.data;
    },
    initialData: categories,
    staleTime: 60_000,
  });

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

  const categoryIdValue = watch("categoryId");
  const thumbnailValue = watch("thumbnail");

  useEffect(() => {
    if (!categoryIdValue && liveCategories[0]?._id) {
      setValue("categoryId", liveCategories[0]._id);
    }
  }, [categoryIdValue, liveCategories, setValue]);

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

    const ext = file.name.includes(".")
      ? (file.name.split(".").pop()?.toLowerCase() ?? "")
      : "";

    if (file.size === 0) {
      setFileError("Selected file cannot be empty.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    if (file.size > MAX_DIGITAL_FILE_BYTES) {
      setFileError("File size must not exceed 4 MB.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    if (ext === "svg" && file.size > 2 * 1024 * 1024) {
      setFileError(
        "SVG assets must be 2 MB or smaller (package larger bundles as .zip).",
      );
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    setFileError(null);
    setSelectedFile(file);
    if (ext) {
      setValue("fileType", ext.toUpperCase(), { shouldValidate: true });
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

        <div className="flex flex-wrap items-center gap-2.5">
          <DashboardRefreshButton
            queryKeys={[["seller", "categories"]]}
            refreshServer
            isFetching={isFetchingCategories}
          />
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
        onSubmit={handleSubmit(onSubmit, () => {
          if (!selectedFile) {
            setFileError("Please select your digital product archive or file.");
          }
          toast.error("Please fix the highlighted fields before submitting.");
        })}
        noValidate
        className="space-y-6 rounded-lg border border-border bg-card p-6"
      >
        <ProductDetailsFields
          categories={liveCategories}
          register={register}
          errors={errors}
          disabled={createMutation.isPending}
        />

        <ProductMediaFields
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
          disabled={createMutation.isPending}
        />

        <DigitalFileDropzone
          fileInputRef={fileInputRef}
          selectedFile={selectedFile}
          fileError={fileError}
          errors={errors}
          disabled={createMutation.isPending}
          register={register}
          onFilePick={handleFilePick}
          onClearFile={() => {
            setSelectedFile(null);
            setValue("fileType", "");
            setValue("fileSize", "");
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
        />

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
            disabled={createMutation.isPending || isThumbnailUploading}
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
