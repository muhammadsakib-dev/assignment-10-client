import { z } from "zod";

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name cannot exceed 120 characters"),
  image: z
    .string()
    .trim()
    .max(500, "Image URL must be at most 500 characters")
    .refine((val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    }, "Please provide a valid http or https image URL"),
  phone: z.string().trim().max(30, "Phone number cannot exceed 30 characters"),
  bio: z.string().trim().max(600, "Bio cannot exceed 600 characters"),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
