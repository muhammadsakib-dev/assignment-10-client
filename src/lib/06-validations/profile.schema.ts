import { z } from "zod";
import { isValidPublicHttpUrl } from "./auth.schema";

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
    .refine(
      (val) => !val || isValidPublicHttpUrl(val),
      "Please provide a valid public http or https image URL",
    ),
  phone: z.string().trim().max(30, "Phone number cannot exceed 30 characters"),
  bio: z.string().trim().max(600, "Bio cannot exceed 600 characters"),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
