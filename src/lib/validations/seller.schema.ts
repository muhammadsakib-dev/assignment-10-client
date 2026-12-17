import { z } from "zod";

export const ALLOWED_DIGITAL_FILE_ACCEPT =
  ".zip,.rar,.7z,.pdf,.epub,.fig,.psd,.ai,.sketch,.xd,.pptx,.svg,.png,.jpg,.jpeg,.webp,.json";

export const MAX_DIGITAL_FILE_BYTES = 50 * 1024 * 1024;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseDelimitedList(raw: string): string[] {
  return raw
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

const requiredHttpUrl = z
  .string()
  .trim()
  .min(1, "URL is required")
  .max(500, "URL must be at most 500 characters")
  .refine(isValidHttpUrl, "Must be a valid http or https URL");

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500, "URL must be at most 500 characters")
  .refine(
    (val) => val.length === 0 || isValidHttpUrl(val),
    "Must be a valid http or https URL",
  );

export const sellerApplicationSchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(2, "Store name must be at least 2 characters")
    .max(100, "Store name cannot exceed 100 characters"),
  storeDescription: z
    .string()
    .trim()
    .min(10, "Store description must be at least 10 characters")
    .max(1000, "Store description cannot exceed 1000 characters"),
  portfolioUrl: optionalHttpUrl,
});

export type SellerApplicationFormValues = z.infer<
  typeof sellerApplicationSchema
>;

export const sellerVerificationSchema = z.object({
  documentUrl: requiredHttpUrl,
  notes: z.string().trim().max(500, "Notes cannot exceed 500 characters"),
});

export type SellerVerificationFormValues = z.infer<
  typeof sellerVerificationSchema
>;

export const sellerProductSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Product name must be at least 3 characters")
      .max(150, "Product name cannot exceed 150 characters"),
    categoryId: z
      .string()
      .trim()
      .regex(/^[a-fA-F0-9]{24}$/, "Please select a valid category"),
    shortDescription: z
      .string()
      .trim()
      .min(10, "Short description must be at least 10 characters")
      .max(300, "Short description cannot exceed 300 characters"),
    fullDescription: z
      .string()
      .trim()
      .min(20, "Full description must be at least 20 characters")
      .max(8000, "Full description cannot exceed 8000 characters"),
    thumbnail: requiredHttpUrl,
    previewImagesText: z.string().trim().max(5500),
    regularPrice: z
      .string()
      .trim()
      .refine((val) => {
        const num = Number(val);
        return Number.isFinite(num) && num > 0 && num <= 100_000;
      }, "Regular price must be greater than $0 and at most $100,000"),
    discountPrice: z
      .string()
      .trim()
      .refine((val) => {
        if (!val) return true;
        const num = Number(val);
        return Number.isFinite(num) && num >= 0 && num <= 100_000;
      }, "Discount price must be $0 or higher"),
    tagsText: z.string().trim().max(600),
    fileType: z
      .string()
      .trim()
      .max(20, "File type cannot exceed 20 characters"),
    fileSize: z
      .string()
      .trim()
      .max(40, "File size cannot exceed 40 characters"),
  })
  .superRefine((data, ctx) => {
    if (data.discountPrice) {
      const regular = Number(data.regularPrice);
      const discount = Number(data.discountPrice);
      if (
        Number.isFinite(regular) &&
        Number.isFinite(discount) &&
        discount >= regular
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["discountPrice"],
          message: "Discount price must be strictly lower than regular price",
        });
      }
    }

    const previewUrls = parseDelimitedList(data.previewImagesText);
    if (previewUrls.length > 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["previewImagesText"],
        message: "At most 10 preview image URLs are allowed",
      });
    } else if (previewUrls.some((url) => !isValidHttpUrl(url))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["previewImagesText"],
        message: "Each preview image must be a valid http or https URL",
      });
    }

    const tags = parseDelimitedList(data.tagsText);
    if (tags.length > 15) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tagsText"],
        message: "At most 15 tags are allowed",
      });
    } else if (tags.some((t) => t.length > 40)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tagsText"],
        message: "Each tag must be at most 40 characters",
      });
    }
  });

export type SellerProductFormValues = z.infer<typeof sellerProductSchema>;
