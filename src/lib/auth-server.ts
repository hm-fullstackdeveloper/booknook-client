import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { MongoClient } from "mongodb"



const mongoUrl = process.env.MONGO_CLIENT_DB_URL
const secret = process.env.BETTER_AUTH_SECRET
const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000"

if (!mongoUrl) {
  throw new Error("MONGO_CLIENT_DB_URL is missing. Add it to .env.")
}

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is missing. Add it to .env.")
}


const globalForMongo = globalThis as typeof globalThis & {
  booknookMongoClient?: MongoClient
}

const mongoClient =
  globalForMongo.booknookMongoClient ?? new MongoClient(mongoUrl)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.booknookMongoClient = mongoClient
}

const db = mongoClient.db("books")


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

      enabled: true,
      trustedProviders: ["google", "github"],
   
      requireLocalEmailVerified: false,
    },
  },
  
  trustedOrigins: [
  baseURL,
  "https://booknook-client-gf1s.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
],
})

export type AuthSession = typeof auth.$Infer.Session
