"use client";

import { cn } from "cn";
import { Link2, Loader2, Upload, User, X } from "lucide-react";
import Image from "next/image";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ALLOWED_AVATAR_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

interface AvatarUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  error?: string;
  disabled?: boolean;
}

function isValidPreviewUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function AvatarUploadField({
  value,
  onChange,
  onUploadingChange,
  error,
  disabled = false,
}: AvatarUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const uploadSeqRef = useRef(0);

  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [isUploading, setIsUploading] = useState(false);
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);

  const trimmedValue = value.trim();
  const showPreview =
    isValidPreviewUrl(trimmedValue) && failedPreviewUrl !== trimmedValue;

  useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  useEffect(() => {
    return () => {
      uploadSeqRef.current += 1;
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, []);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (!ALLOWED_AVATAR_MIME_TYPES.has(selectedFile.type)) {
      toast.error("Only JPEG, PNG, WebP, or GIF images are allowed.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (selectedFile.size > MAX_AVATAR_BYTES) {
      toast.error("Profile photo must be 5 MB or smaller.");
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

      const response = await fetch("/api/upload/avatar", {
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
        toast.error(payload?.message ?? "Could not upload profile photo");
        return;
      }

      onChange(payload.data.url);
      toast.success("Profile photo uploaded");
    } catch (err) {
      if (
        (err instanceof DOMException && err.name === "AbortError") ||
        currentSeq !== uploadSeqRef.current
      ) {
        return;
      }
      toast.error(
        "Photo upload failed. You can also paste a direct image URL.",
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
        <Label
          htmlFor={mode === "url" ? "avatar-url-input" : "avatar-file-input"}
        >
          Profile Photo
        </Label>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Profile photo source"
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

      <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-subtle/50 p-2">
        <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card">
          {showPreview ? (
            <Image
              src={trimmedValue}
              alt="Profile photo preview"
              fill
              unoptimized
              sizes="36px"
              onError={() => setFailedPreviewUrl(trimmedValue)}
              className="object-cover"
            />
          ) : (
            <User className="size-4 text-muted-foreground" aria-hidden="true" />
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
                id="avatar-file-input"
              />
              <label
                htmlFor="avatar-file-input"
                className={cn(
                  "flex min-h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-input bg-card px-3 py-1.5 text-center text-xs font-medium text-foreground/85 transition-colors hover:border-primary/50 hover:bg-muted peer-focus-visible:border-ring peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
                  (disabled || isUploading) && "pointer-events-none opacity-60",
                )}
              >
                {isUploading ? (
                  <>
                    <Loader2
                      className="size-3.5 shrink-0 animate-spin text-primary"
                      aria-hidden="true"
                    />
                    <span>Uploading photo...</span>
                  </>
                ) : (
                  <>
                    <Upload
                      className="size-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      {showPreview
                        ? "Replace photo (max 5MB)"
                        : "Choose image (max 5MB)"}
                    </span>
                  </>
                )}
              </label>
            </>
          ) : (
            <Input
              id="avatar-url-input"
              type="url"
              value={value}
              disabled={disabled || isUploading}
              onChange={(event) => {
                setFailedPreviewUrl(null);
                onChange(event.target.value);
              }}
              placeholder="https://example.com/your-photo.jpg"
              aria-invalid={Boolean(error)}
              className="h-9 bg-card text-xs"
            />
          )}
        </div>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
