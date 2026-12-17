"use client";

import { cn } from "cn";
import { Star } from "lucide-react";

interface ReviewStarsSelectorProps {
  value: number;
  onChange: (rating: number) => void;
  disabled?: boolean;
}

export function ReviewStarsSelector({
  value,
  onChange,
  disabled = false,
}: ReviewStarsSelectorProps) {
  return (
    <fieldset className="inline-flex items-center gap-1 border-0 p-0">
      <legend className="sr-only">Rating out of 5 stars</legend>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          aria-pressed={star === value}
          aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
          disabled={disabled}
          onClick={() => onChange(star)}
          className="rounded-sm p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none"
        >
          <Star
            className={cn(
              "size-4 transition-colors",
              star <= value
                ? "fill-warning text-warning"
                : "text-muted-foreground/40 hover:text-warning/70",
            )}
            aria-hidden="true"
          />
        </button>
      ))}
    </fieldset>
  );
}
