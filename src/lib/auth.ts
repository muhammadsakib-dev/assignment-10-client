import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { getServerEnv, isGoogleOAuthConfigured } from "./env";
import { getMongoClient, getMongoDb } from "./mongodb";

const env = getServerEnv();
const mongoClient = getMongoClient();
const mongoDb = getMongoDb();

const googleClientId = env.GOOGLE_CLIENT_ID;
const googleClientSecret = env.GOOGLE_CLIENT_SECRET;

const normalizedAppUrl = new URL(env.APP_URL).origin;

export const JWT_AUDIENCE = "pixelmart-api";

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
    max: 30,
    storage: "database",
    customRules: {
      "/sign-in/email": {
        window: 60,
        max: 5,
      },
      "/sign-up/email": {
        window: 300,
        max: 5,
      },
    },
  },
  advanced: {
    useSecureCookies:
      process.env.NODE_ENV === "production" &&
      normalizedAppUrl.startsWith("https://"),
    ipAddress: {
      ipAddressHeaders: [
        "x-vercel-forwarded-for",
        "cf-connecting-ip",
        "x-real-ip",
        "x-forwarded-for",
      ],
    },
  },
  plugins: [
    jwt({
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
