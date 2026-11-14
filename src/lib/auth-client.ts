import { createAuthClient } from "better-auth/react"

/**
 * Browser-side Better Auth client.
 *
 * The auth API is served from the same origin at `/api/auth`, so no `baseURL`
 * is needed — it is resolved from the current page at call time.
 *
 * Usage:
 *   authClient.signUp.email({ name, email, password, image })
 *   authClient.signIn.email({ email, password })
 *   authClient.signOut()
 *   authClient.useSession()
 *   authClient.updateUser({ image })
 */
export const authClient = createAuthClient()

/** Profile pictures we accept, in `accept="..."` form. */
export const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp"

/** Keep in sync with `ALLOWED_TYPES` / `MAX_BYTES` in `app/api/avatar/route.ts`. */
export const AVATAR_MAX_BYTES = 4 * 1024 * 1024

const AVATAR_TYPES = new Set(AVATAR_ACCEPT.split(","))
const AVATAR_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"])

/**
 * Validates a picked picture before it is uploaded, so the reader gets an
 * instant message instead of waiting for the request. The route repeats the
 * same checks on the server because a browser check can be bypassed.
 *
 * Returns an error message, or `null` when the file is fine.
 */
export function avatarFileError(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? ""
  const typeOk = file.type
    ? AVATAR_TYPES.has(file.type)
    : AVATAR_EXTENSIONS.has(extension)

  if (!typeOk) return "Use a JPG, PNG or WEBP image."

  if (file.size > AVATAR_MAX_BYTES) return "Keep the picture under 4 MB."

  return null
}

/**
 * Sends a profile picture to `POST /api/avatar`, which uploads it to ImgBB and
 * answers with a public URL. Only that URL is stored on the user — never a
 * local or temporary file path.
 */
export async function uploadAvatar(file: File) {
  const invalid = avatarFileError(file)

  if (invalid) throw new Error(invalid)

  const body = new FormData()
  body.append("file", file)

  const response = await fetch("/api/avatar", { method: "POST", body })
  const data = (await response.json().catch(() => null)) as {
    url?: unknown
    message?: unknown
  } | null

  if (!response.ok) {
    throw new Error(
      typeof data?.message === "string" && data.message.trim()
        ? data.message
        : "Could not upload the picture. Please try again."
    )
  }

  if (typeof data?.url !== "string" || !data.url) {
    throw new Error("The upload did not return an image URL.")
  }

  return data.url
}
