"use client";

import { cn } from "cn";
import { ImageIcon, Link2, Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB (Vercel-safe)

interface ImageUploadFieldProps {
  idPrefix: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  uploadEndpoint?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  compact?: boolean;
  /** Changing this key cancels any in-flight upload (e.g., switching edited products). */
  resetKey?: string | null;
}

function isValidPreviewUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function ImageUploadField({
  idPrefix,
  label,
  value,
  onChange,
  onUploadingChange,
  uploadEndpoint = "/api/upload/product-image",
  placeholder = "https://images.unsplash.com/...",
  error,
  disabled = false,
  compact = false,
  resetKey,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const uploadSeqRef = useRef(0);

  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [isUploading, setIsUploading] = useState(false);
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);

  const trimmedValue = value.trim();
  const showPreview =
    isValidPreviewUrl(trimmedValue) && failedPreviewUrl !== trimmedValue;

  const fileInputId = `${idPrefix}-file`;
  const urlInputId = `${idPrefix}-url`;
  const lowerLabel = label.toLowerCase();

  useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  // Cancel any in-flight upload when switching target items or unmounting
  useEffect(() => {
    void resetKey;
    uploadSeqRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsUploading(false);
    setFailedPreviewUrl(null);
    return () => {
      uploadSeqRef.current += 1;
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, [resetKey]);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (!ALLOWED_IMAGE_MIME_TYPES.has(selectedFile.type)) {
      toast.error("Only JPEG, PNG, WebP, or GIF images are allowed.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (selectedFile.size > MAX_IMAGE_BYTES) {
      toast.error(`${label} must be 4 MB or smaller.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const currentSeq = ++uploadSeqRef.current;

    setIsUploading(true);
    setFailedPreviewUrl(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(uploadEndpoint, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      if (currentSeq !== uploadSeqRef.current) return;

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        data?: { url?: string };
        message?: string;
      } | null;

      if (!response.ok || !payload?.success || !payload.data?.url) {
        const errorMessage =
          payload?.message ??
          (response.status === 413
            ? `${label} must be 4 MB or smaller.`
            : `Could not upload ${lowerLabel}.`);
        toast.error(errorMessage);
        return;
      }

      onChange(payload.data.url);
      toast.success(payload.message ?? `${label} uploaded`);
    } catch (err) {
      if (
        (err instanceof DOMException && err.name === "AbortError") ||
        currentSeq !== uploadSeqRef.current
      ) {
        return;
      }
      toast.error(
        `Could not upload ${lowerLabel}. You can also switch to URL mode and paste a link.`,
      );
    } finally {
      if (currentSeq === uploadSeqRef.current) {
        setIsUploading(false);
        abortControllerRef.current = null;
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={mode === "url" ? urlInputId : fileInputId}>
          {label}
        </Label>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label={`${label} source`}
            className="inline-flex items-center rounded-md border border-border bg-muted/60 p-0.5 text-[11px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "upload"}
              disabled={disabled || isUploading}
              onClick={() => setMode("upload")}
              className={cn(
                "inline-flex items-center gap-1 rounded-sm px-2 py-0.5 font-medium transition-colors",
                mode === "upload"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Upload className="size-3" aria-hidden="true" />
              <span>Upload</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "url"}
              disabled={disabled || isUploading}
              onClick={() => setMode("url")}
              className={cn(
                "inline-flex items-center gap-1 rounded-sm px-2 py-0.5 font-medium transition-colors",
                mode === "url"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Link2 className="size-3" aria-hidden="true" />
              <span>URL</span>
            </button>
          </div>

          {trimmedValue.length > 0 && (
            <button
              type="button"
              disabled={disabled || isUploading}
              onClick={() => {
                onChange("");
                setFailedPreviewUrl(null);
              }}
              className="inline-flex items-center gap-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <div
        className={cn(
          "flex items-center gap-3 rounded-lg border bg-surface-subtle/50 p-2",
          error ? "border-destructive/60" : "border-border",
        )}
      >
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-card",
            compact ? "h-12 w-16" : "h-14 w-22",
          )}
        >
          {showPreview ? (
            <Image
              src={trimmedValue}
              alt={`${label} preview`}
              fill
              unoptimized
              sizes={compact ? "64px" : "88px"}
              onError={() => setFailedPreviewUrl(trimmedValue)}
              className="object-cover"
            />
          ) : (
            <ImageIcon
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          {mode === "upload" ? (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={disabled || isUploading}
                onChange={(event) => void handleFileChange(event)}
                className="peer sr-only"
                id={fileInputId}
              />
              <label
                htmlFor={fileInputId}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-input bg-card px-3 text-center text-xs font-medium text-foreground/85 transition-colors hover:border-primary/50 hover:bg-muted peer-focus-visible:border-ring peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
                  compact ? "min-h-9 py-1.5" : "min-h-10 py-2",
                  (disabled || isUploading) && "pointer-events-none opacity-60",
                )}
              >
                {isUploading ? (
                  <>
                    <Loader2
                      className="size-3.5 shrink-0 animate-spin text-primary"
                      aria-hidden="true"
                    />
                    <span>Uploading image...</span>
                  </>
                ) : (
                  <>
                    <Upload
                      className="size-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      {showPreview
                        ? "Replace image (max 4MB)"
                        : "Upload image (JPG, PNG, WebP · max 4MB)"}
                    </span>
                  </>
                )}
              </label>
            </>
          ) : (
            <Input
              id={urlInputId}
              type="url"
              value={value}
              disabled={disabled || isUploading}
              onChange={(event) => {
                setFailedPreviewUrl(null);
                onChange(event.target.value);
              }}
              placeholder={placeholder}
              aria-invalid={Boolean(error)}
              className={cn("bg-card text-xs", compact ? "h-9" : "h-10")}
            />
          )}
        </div>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
