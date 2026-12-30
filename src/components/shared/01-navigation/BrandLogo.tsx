import { cn } from "cn";
import Link from "next/link";

interface BrandLogoProps {
  size?: "sm" | "md";
  href?: string;
  className?: string;
  onClick?: () => void;
}

export function BrandLogo({
  size = "md",
  href = "/",
  className,
  onClick,
}: BrandLogoProps) {
  const iconBoxSize = size === "sm" ? "size-7 rounded-md" : "size-8 rounded-lg";
  const textSize = size === "sm" ? "text-base" : "text-[17px]";

  const content = (
    <span
      className={cn("inline-flex items-center gap-2.5 select-none", className)}
    >
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-2xs ring-1 ring-primary/15",
          iconBoxSize,
        )}
        aria-hidden="true"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className={size === "sm" ? "size-3.5" : "size-4"}
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="2.5"
            y="2.5"
            width="6.5"
            height="6.5"
            rx="1.25"
            fill="currentColor"
          />
          <rect
            x="11"
            y="2.5"
            width="6.5"
            height="6.5"
            rx="1.25"
            fill="currentColor"
            fillOpacity="0.45"
          />
          <rect
            x="2.5"
            y="11"
            width="6.5"
            height="6.5"
            rx="1.25"
            fill="currentColor"
          />
          <rect
            x="11"
            y="11"
            width="6.5"
            height="6.5"
            rx="1.25"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      </span>
      <span
        className={cn(
          "font-heading font-semibold tracking-[-0.025em] text-foreground",
          textSize,
        )}
      >
        Pixel<span className="text-primary">Mart</span>
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="PixelMart Home"
      className="inline-flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {content}
    </Link>
  );
}
