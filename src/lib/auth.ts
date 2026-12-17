import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";
import { getServerEnv, isGoogleOAuthConfigured } from "./env";
import { getMongoClient, getMongoDb } from "./mongodb";
import { recordDevResetPreview } from "./password-reset-preview";

const env = getServerEnv();
const mongoClient = getMongoClient();
const mongoDb = getMongoDb();

const googleClientId = env.GOOGLE_CLIENT_ID;
const googleClientSecret = env.GOOGLE_CLIENT_SECRET;

export const JWT_AUDIENCE = "pixelmart-api";

function isEligibleForSelfPasswordReset(
  user: Record<string, unknown> | null | undefined,
): boolean {
  if (!user) return false;
  const role = typeof user.role === "string" ? user.role : "buyer";
  const accountStatus =
    typeof user.accountStatus === "string" ? user.accountStatus : "active";
  return (role === "buyer" || role === "seller") && accountStatus === "active";
}

function isStrongPixelMartPassword(password: string): boolean {
  return (
    password.length >= 6 &&
    password.length <= 128 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password)
  );
}

async function findUserRecordById(
  userId: string,
  internalFind?: (id: string) => Promise<unknown>,
): Promise<Record<string, unknown> | null> {
  if (internalFind) {
    const internalUser = await internalFind(userId);
    if (internalUser && typeof internalUser === "object") {
      return internalUser as Record<string, unknown>;
    }
  }

  const doc = await mongoDb
    .collection<{ _id?: ObjectId | string }>("users")
    .findOne({
      _id: ObjectId.isValid(userId) ? new ObjectId(userId) : userId,
    });

  return doc ? (doc as unknown as Record<string, unknown>) : null;
}

export const auth = betterAuth({
  database: mongodbAdapter(mongoDb, {
    client: mongoClient,
  }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: Array.from(new Set([env.APP_URL, env.BETTER_AUTH_URL])),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    // Assignment-10 explicitly omits email verification on signup/login
    requireEmailVerification: false,
    resetPasswordTokenExpiresIn: 60 * 15,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      if (
        !isEligibleForSelfPasswordReset(
          user as unknown as Record<string, unknown>,
        )
      ) {
        return;
      }
      recordDevResetPreview(user.email, url);
    },
  },
  databaseHooks: {
    verification: {
      create: {
        before: async (verification, ctx) => {
          if (
            typeof verification.identifier === "string" &&
            verification.identifier.startsWith("reset-password:")
          ) {
            const targetUser = await findUserRecordById(
              String(verification.value),
              ctx
                ? (id) => ctx.context.internalAdapter.findUserById(id)
                : undefined,
            );
            // Block token issuance for Admins, blocked accounts, or unknown IDs
            if (!isEligibleForSelfPasswordReset(targetUser)) {
              return false;
            }
          }
          return { data: verification };
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/reset-password") {
        return;
      }

      const body = ctx.body as Record<string, unknown> | undefined;
      const query = ctx.query as Record<string, unknown> | undefined;
      const newPassword = body?.newPassword;

      if (
        typeof newPassword !== "string" ||
        !isStrongPixelMartPassword(newPassword)
      ) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must be 6–128 characters and include at least one uppercase and one lowercase letter.",
        });
      }

      const token =
        typeof body?.token === "string"
          ? body.token
          : typeof query?.token === "string"
            ? query.token
            : "";

      if (token) {
        const verificationId = `reset-password:${token}`;
        const verification =
          await ctx.context.internalAdapter.findVerificationValue(
            verificationId,
          );

        if (verification && verification.expiresAt > new Date()) {
          const targetUser = await findUserRecordById(
            verification.value,
            (id) => ctx.context.internalAdapter.findUserById(id),
          );

          if (!isEligibleForSelfPasswordReset(targetUser)) {
            await ctx.context.internalAdapter.consumeVerificationValue(
              verificationId,
            );
            throw new APIError("FORBIDDEN", {
              message:
                "Password reset is only available for active Buyer and Seller accounts.",
            });
          }
        }
      }
    }),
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
  plugins: [
    jwt({
      jwks: {
        keyPairConfig: {
          alg: "EdDSA",
          crv: "Ed25519",
        },
      },
      jwt: {
        issuer: env.BETTER_AUTH_URL,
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
