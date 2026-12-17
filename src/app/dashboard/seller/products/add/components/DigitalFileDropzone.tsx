"use client";

import { FileArchive, Upload, X } from "lucide-react";
import type { ChangeEvent, RefObject } from "react";
import type { UseFormRegister } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ALLOWED_DIGITAL_FILE_ACCEPT,
  type SellerProductFormValues,
} from "@/lib/validations";
import { formatFileSize } from "@/types";

interface DigitalFileDropzoneProps {
  fileInputRef: RefObject<HTMLInputElement | null>;
  selectedFile: File | null;
  fileError: string | null;
  disabled: boolean;
  register: UseFormRegister<SellerProductFormValues>;
  onFilePick: (event: ChangeEvent<HTMLInputElement>) => void;
  onClearFile: () => void;
}

export function DigitalFileDropzone({
  fileInputRef,
  selectedFile,
  fileError,
  disabled,
  register,
  onFilePick,
  onClearFile,
}: DigitalFileDropzoneProps) {
  return (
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
          disabled={disabled}
          onChange={onFilePick}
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
              onClick={onClearFile}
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
        {fileError && <p className="text-xs text-destructive">{fileError}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prod-filetype">File Type</Label>
          <Input
            id="prod-filetype"
            placeholder="Auto-detected (e.g. ZIP, PDF)"
            disabled={disabled}
            className="h-10 bg-card font-mono uppercase"
            {...register("fileType")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prod-filesize">File Size</Label>
          <Input
            id="prod-filesize"
            placeholder="Auto-detected (e.g. 24.5 MB)"
            disabled={disabled}
            className="h-10 bg-card font-mono"
            {...register("fileSize")}
          />
        </div>
      </div>
    </div>
  );
}
