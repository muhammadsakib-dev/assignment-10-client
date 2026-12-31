import { APIError, betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";
import { getServerEnv, isGoogleOAuthConfigured } from "../01-config/env";
import { getMongoClient, getMongoDb } from "../01-config/mongodb";
import { isValidPublicHttpUrl } from "../06-validations/auth.schema";

const env = getServerEnv();
const mongoClient = getMongoClient();
const mongoDb = getMongoDb();

const googleClientId = env.GOOGLE_CLIENT_ID;
const googleClientSecret = env.GOOGLE_CLIENT_SECRET;

const normalizedAppUrl = new URL(env.APP_URL).origin;

const JWT_AUDIENCE = "pixelmart-api";

function validateAuthProfileFields(
  data: Record<string, unknown>,
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = { ...data };

  if (typeof sanitized.name === "string") {
    const trimmedName = sanitized.name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 120) {
      throw new APIError("BAD_REQUEST", {
        message: "Name must be between 2 and 120 characters.",
      });
    }
    sanitized.name = trimmedName;
  }

  if (typeof sanitized.image === "string") {
    const trimmedImage = sanitized.image.trim();
    if (
      trimmedImage.length > 0 &&
      (trimmedImage.length > 500 || !isValidPublicHttpUrl(trimmedImage))
    ) {
      throw new APIError("BAD_REQUEST", {
        message: "Please provide a valid public http or https image URL.",
      });
    }
    sanitized.image = trimmedImage;
  }

  return sanitized;
}

export const auth = betterAuth({
  database: mongodbAdapter(mongoDb, {
    client: mongoClient,
  }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: normalizedAppUrl,
  trustedOrigins: [normalizedAppUrl],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    // Assignment-10 explicitly omits email verification on signup/login
    requireEmailVerification: false,
  },
  ...(isGoogleOAuthConfigured() && googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  user: {
    // Share the exact same "users" collection as the Express Mongoose UserModel
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "buyer",
        required: true,
        // Prevent clients from ever supplying or escalating role during signup/update
        input: false,
      },
      accountStatus: {
        type: "string",
        defaultValue: "active",
        required: true,
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh daily
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    storage: "database",
    customRules: {
      "/get-session": false,
      "/token": false,
      "/jwks": false,
      "/sign-in/email": {
        window: 60,
        max: 15,
      },
      "/sign-up/email": {
        window: 300,
        max: 10,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const userId = session.userId;
          const userDoc = await mongoDb.collection("users").findOne<{
            accountStatus?: string;
          }>(
            ObjectId.isValid(userId)
              ? { _id: new ObjectId(userId) }
              : { id: userId },
            { projection: { accountStatus: 1 } },
          );
          if (userDoc?.accountStatus === "blocked") {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been blocked by an administrator.",
            });
          }
        },
      },
    },
    user: {
      create: {
        before: async (user) => {
          const data = validateAuthProfileFields(user);
          return { data };
        },
      },
      update: {
        before: async (user, context) => {
          const sessionUser = context?.context?.session?.user as
            | Record<string, unknown>
            | undefined;
          if (sessionUser?.accountStatus === "blocked") {
            throw new APIError("FORBIDDEN", {
              message: "Blocked accounts cannot update profile details.",
            });
          }
          const data = validateAuthProfileFields(user);
          return { data };
        },
      },
    },
  },
  advanced: {
    useSecureCookies:
      process.env.NODE_ENV === "production" &&
      normalizedAppUrl.startsWith("https://"),
    ipAddress: {
      ipAddressHeaders: process.env.VERCEL
        ? ["x-vercel-forwarded-for", "x-forwarded-for"]
        : ["x-forwarded-for"],
    },
  },
  plugins: [
    jwt({
      disableSettingJwtHeader: true,
      jwks: {
        keyPairConfig: {
          alg: "EdDSA",
          crv: "Ed25519",
        },
      },
      jwt: {
        issuer: normalizedAppUrl,
        audience: JWT_AUDIENCE,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: typeof user.role === "string" ? user.role : "buyer",
          accountStatus:
            typeof user.accountStatus === "string"
              ? user.accountStatus
              : "active",
        }),
      },
    }),
    nextCookies(),
  ],
});

export type BetterAuthInstance = typeof auth;
