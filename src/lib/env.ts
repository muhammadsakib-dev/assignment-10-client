import { z } from "zod";

const emptyToUndefined = (val: unknown): unknown =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const isPlaceholder = (val: string | undefined): boolean =>
  !val ||
  val.trim().length === 0 ||
  val.includes("your_dev_") ||
  val.includes("your_prod_");

const serverEnvSchema = z.object({
  APP_URL: z.string().url().default("http://localhost:3000"),
  API_URL: z.string().url().default("http://localhost:5000/api"),
  BETTER_AUTH_SECRET: z
    .string()
    .min(16, "BETTER_AUTH_SECRET must be at least 16 characters"),
  BETTER_AUTH_URL: z.string().url().default("http://localhost:3000"),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  GOOGLE_CLIENT_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  GOOGLE_CLIENT_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  CLOUDINARY_URL: z.preprocess(emptyToUndefined, z.string().optional()),
});

let cachedEnv: z.infer<typeof serverEnvSchema> | null = null;

export function getServerEnv() {
  if (!cachedEnv) {
    const parsed = serverEnvSchema.safeParse(process.env);
    if (!parsed.success) {
      const details = parsed.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      throw new Error(`Invalid client server environment: ${details}`);
    }
    cachedEnv = parsed.data;
  }
  return cachedEnv;
}

export function isGoogleOAuthConfigured(): boolean {
  const env = getServerEnv();
  return (
    !isPlaceholder(env.GOOGLE_CLIENT_ID) &&
    !isPlaceholder(env.GOOGLE_CLIENT_SECRET)
  );
}

export function isCloudinaryConfigured(): boolean {
  const env = getServerEnv();
  return (
    !isPlaceholder(env.CLOUDINARY_URL) &&
    Boolean(env.CLOUDINARY_URL?.startsWith("cloudinary://"))
  );
}
