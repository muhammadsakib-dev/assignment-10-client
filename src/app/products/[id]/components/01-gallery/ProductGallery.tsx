"use client";

import { cn } from "cn";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ImageOff, Maximize2 } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/05-motion";

interface ProductGalleryProps {
  productName: string;
  fileType: string;
  thumbnail: string;
  previewImages?: string[];
}

export function ProductGallery({
  productName,
  fileType,
  thumbnail,
  previewImages,
}: ProductGalleryProps) {
  const images = useMemo(() => {
    const unique = new Set<string>();
    if (thumbnail) {
      unique.add(thumbnail);
    }
    for (const img of previewImages ?? []) {
      if (img && img.trim().length > 0) {
        unique.add(img.trim());
      }
    }
    return Array.from(unique);
  }, [thumbnail, previewImages]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const activeUrl = images[safeIndex] ?? "";
  const activeFailed = !activeUrl || failedUrls.includes(activeUrl);

  const markFailed = (url: string) => {
    setFailedUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  const handleStep = (delta: number) => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev + delta + images.length) % images.length);
  };

  return (
    <section aria-label="Product preview gallery" className="space-y-3">
      <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-muted">
        {activeFailed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-subtle text-muted-foreground">
            <ImageOff className="size-8 opacity-60" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-wider">
              Preview unavailable
            </span>
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeUrl}
              initial={{ opacity: 0, scale: 1.01 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
              className="relative h-full w-full"
            >
              <Image
                src={activeUrl}
                alt={`${productName} preview ${safeIndex + 1}`}
                fill
                priority={safeIndex === 0}
                sizes="(max-width: 1024px) 100vw, 58vw"
                onError={() => markFailed(activeUrl)}
                className="object-cover transition-transform duration-300 group-hover:scale-[1.015]"
              />
            </motion.div>
          </AnimatePresence>
        )}

        <span className="absolute top-3 left-3 rounded-sm border border-border bg-card/95 px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide text-foreground">
          {fileType}
        </span>

        {!activeFailed && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open full-size image preview"
            className="absolute right-3 bottom-3 h-8 gap-1.5 rounded-md border border-border bg-card/95 px-2.5 text-xs font-medium text-foreground shadow-xs backdrop-blur-xs hover:bg-card"
          >
            <Maximize2 className="size-3.5" aria-hidden="true" />
            <span>Preview</span>
          </Button>
        )}
      </div>

      {images.length > 1 && (
        <ul
          aria-label="Preview thumbnails"
          className="grid grid-cols-4 gap-2.5 sm:grid-cols-5"
        >
          {images.map((url, idx) => {
            const isSelected = idx === safeIndex;
            const thumbFailed = failedUrls.includes(url);

            return (
              <li key={url}>
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View preview image ${idx + 1}`}
                  aria-pressed={isSelected}
                  className={cn(
                    "relative aspect-[16/10] w-full overflow-hidden rounded-md border bg-muted transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-border opacity-80 hover:opacity-100",
                  )}
                >
                  {thumbFailed ? (
                    <div className="flex h-full w-full items-center justify-center bg-surface-subtle text-muted-foreground">
                      <ImageOff
                        className="size-4 opacity-60"
                        aria-hidden="true"
                      />
                    </div>
                  ) : (
                    <Image
                      src={url}
                      alt={`${productName} thumbnail ${idx + 1}`}
                      fill
                      sizes="160px"
                      onError={() => markFailed(url)}
                      className="object-cover"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] gap-3 p-4 sm:max-w-4xl">
          <DialogHeader className="pr-8">
            <DialogTitle className="font-heading text-base font-semibold">
              {productName}
            </DialogTitle>
            <DialogDescription className="font-mono text-[11px] uppercase tracking-wider">
              Preview {safeIndex + 1} of {images.length} · {fileType}
            </DialogDescription>
          </DialogHeader>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-muted">
            {!activeFailed && (
              <Image
                src={activeUrl}
                alt={`${productName} full preview ${safeIndex + 1}`}
                fill
                sizes="(max-width: 1024px) 92vw, 900px"
                className="object-contain bg-surface-subtle"
              />
            )}

            {images.length > 1 && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  aria-label="Previous preview image"
                  onClick={() => handleStep(-1)}
                  className="absolute top-1/2 left-3 -translate-y-1/2 border border-border bg-card/90 shadow-xs hover:bg-card"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  aria-label="Next preview image"
                  onClick={() => handleStep(1)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 border border-border bg-card/90 shadow-xs hover:bg-card"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
