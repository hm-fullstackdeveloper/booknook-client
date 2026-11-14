import { NextResponse } from "next/server"

import { auth } from "@/lib/auth-server"

// ImgBB needs Node's Buffer, and the Better Auth session check needs the driver.
export const runtime = "nodejs"

const MAX_BYTES = 4 * 1024 * 1024

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"])

function fail(message: string, status: number) {
  return NextResponse.json({ message }, { status })
}

/**
 * Uploads a profile picture to ImgBB and returns its public URL.
 *
 * The image is kept in memory only for the duration of the request, so nothing
 * is ever written to disk and no temporary path can leak into the database.
 */
export async function POST(request: Request) {
  const key = process.env.IMGBB_API_KEY

  if (!key) {
    return fail("Image upload is not configured on the server.", 500)
  }

  const session = await auth.api.getSession({ headers: request.headers })

  if (!session) {
    return fail("Sign in before uploading a picture.", 401)
  }

  let form: FormData

  try {
    form = await request.formData()
  } catch {
    return fail("Send the image as multipart form data.", 400)
  }

  const file = form.get("file")

  if (!(file instanceof File) || file.size === 0) {
    return fail("Choose an image to upload.", 400)
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return fail("Use a PNG, JPG or WEBP image.", 415)
  }

  if (file.size > MAX_BYTES) {
    return fail("Keep the image under 4 MB.", 413)
  }

  const upload = new FormData()
  upload.append(
    "image",
    Buffer.from(await file.arrayBuffer()).toString("base64")
  )

  try {
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
      method: "POST",
      body: upload,
    })
    const result = (await response.json()) as {
      success?: boolean
      data?: { display_url?: unknown; url?: unknown }
    }
    const url = result.data?.display_url ?? result.data?.url

    if (!response.ok || !result.success || typeof url !== "string" || !url) {
      return fail("The image host rejected the upload. Try a smaller image.", 502)
    }

    return NextResponse.json({ url })
  } catch {
    return fail("Could not reach the image host. Please try again.", 502)
  }
}
