"use client";

import { cn } from "cn";
import { Link2, Loader2, Upload, User, X } from "lucide-react";
import Image from "next/image";
import { type ChangeEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AvatarUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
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
  error,
  disabled = false,
}: AvatarUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [isUploading, setIsUploading] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const showPreview = isValidPreviewUrl(value) && !previewError;

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setIsUploading(true);
    setPreviewError(false);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/upload/avatar", {
        method: "POST",
        body: formData,
      });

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
    } catch {
      toast.error(
        "Photo upload failed. You can also paste a direct image URL.",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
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

          {value.trim().length > 0 && (
            <button
              type="button"
              disabled={disabled || isUploading}
              onClick={() => {
                onChange("");
                setPreviewError(false);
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
              src={value}
              alt="Profile photo preview"
              fill
              unoptimized
              sizes="36px"
              onError={() => setPreviewError(true)}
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
                className="sr-only"
                id="avatar-file-input"
              />
              <label
                htmlFor="avatar-file-input"
                className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-input bg-card px-3 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/50 hover:bg-muted"
              >
                {isUploading ? (
                  <>
                    <Loader2
                      className="size-3.5 animate-spin text-primary"
                      aria-hidden="true"
                    />
                    <span>Uploading photo...</span>
                  </>
                ) : (
                  <>
                    <Upload
                      className="size-3.5 text-primary"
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
                setPreviewError(false);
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
