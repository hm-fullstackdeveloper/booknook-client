import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { MongoClient } from "mongodb"

/**
 * Better Auth server instance.
 *
 * Everything here is server-only: `MONGO_CLIENT_DB_URL`, `BETTER_AUTH_SECRET`
 * and the Mongo client never reach the browser. Auth data lives in the `books`
 * database, in Better Auth's own collections (`user`, `session`, `account`,
 * `verification`) — the existing `nooks` collection is never read or written.
 */

const mongoUrl = process.env.MONGO_CLIENT_DB_URL
const secret = process.env.BETTER_AUTH_SECRET
const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000"

if (!mongoUrl) {
  throw new Error("MONGO_CLIENT_DB_URL is missing. Add it to .env.")
}

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is missing. Add it to .env.")
}

// The dev server re-evaluates modules on every edit; caching the client on
// globalThis keeps a single connection pool instead of leaking one per reload.
const globalForMongo = globalThis as typeof globalThis & {
  booknookMongoClient?: MongoClient
}

const mongoClient =
  globalForMongo.booknookMongoClient ?? new MongoClient(mongoUrl)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.booknookMongoClient = mongoClient
}

const db = mongoClient.db("books")

/**
 * A provider is only registered when both of its env vars are present, so a
 * missing Google/GitHub key never stops email + password sign-in from working.
 */
const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET
const githubClientId = process.env.GITHUB_CLIENT_ID
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET

const socialProviders = {
  ...(googleClientId && googleClientSecret
    ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
        },
      }
    : {}),
  ...(githubClientId && githubClientSecret
    ? {
        github: {
          clientId: githubClientId,
          clientSecret: githubClientSecret,
        },
      }
    : {}),
}

export const auth = betterAuth({
  appName: "BookNook",
  baseURL,
  secret,
  database: mongodbAdapter(db, { client: mongoClient }),
  socialProviders,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  account: {
    accountLinking: {
      // Same person, different door: signing in with Google/GitHub using the
      // email of an existing email+password account links to that account
      // instead of creating a second, empty one.
      enabled: true,
      trustedProviders: ["google", "github"],
      // Existing rows created before social login existed are not verified,
      // so the default gate would reject the first Google sign-in with
      // "account not linked". Set this back to `true` if you later add an
      // email-verification step.
      requireLocalEmailVerified: false,
    },
  },
  // Local dev can be reached as localhost or 127.0.0.1; both must be trusted
  // or Better Auth rejects the sign-in/sign-up POST as a cross-origin request.
  trustedOrigins: [baseURL, "http://localhost:3000", "http://127.0.0.1:3000"],
})

export type AuthSession = typeof auth.$Infer.Session
