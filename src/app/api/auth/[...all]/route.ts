import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@/lib/auth-server"

// Better Auth needs Node.js (the MongoDB driver cannot run on the edge runtime).
export const runtime = "nodejs"

export const { GET, POST } = toNextJsHandler(auth)
