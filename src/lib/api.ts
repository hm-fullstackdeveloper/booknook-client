export type Book = {
  _id: string
  title: string
  author: string
  category: string
  copies: number
  description: string
  userName: string
  userEmail: string
  image: string
  dateAdded: string
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? process.env.API_URL ?? "http://localhost:5000"

export const fallbackBooks: Book[] = [
  {
    _id: "featured-1",
    title: "The Shelf Between Us",
    author: "Ayesha Rahman",
    category: "Fiction",
    copies: 5,
    description:
      "A quiet story about the books that bring a neighbourhood together.",
    userName: "",
    userEmail: "",
    image: "/images/hero-library.jpg",
    dateAdded: "",
  },
  {
    _id: "featured-2",
    title: "The Reading Room",
    author: "Mira Das",
    category: "Fantasy",
    copies: 8,
    description:
      "A young reader finds a doorway hidden between the shelves.",
    userName: "",
    userEmail: "",
    image: "/images/hero-reading.jpg",
    dateAdded: "",
  },
  {
    _id: "featured-3",
    title: "A Brief History of Stories",
    author: "Leon Grant",
    category: "Science",
    copies: 12,
    description:
      "How storytelling shaped the way we understand the world.",
    userName: "",
    userEmail: "",
    image: "/images/hero-bookshelf.jpg",
    dateAdded: "",
  },
]

function stringField(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function numberField(value: unknown, fallback: number) {
  const parsed = typeof value === "number" ? value : Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

function normalizeBook(value: unknown, index: number): Book | null {
  if (!value || typeof value !== "object") return null

  const record = value as Record<string, unknown>
  const title = stringField(record.title)
  const image = stringField(record.image)

  // A book needs at least a title or an image to be worth showing.
  if (!title && !image) return null

  return {
    _id: stringField(record._id) || `book-${index}`,
    title: title || "Untitled book",
    author: stringField(record.author) || "Unknown author",
    category: stringField(record.category) || "General",
    copies: numberField(record.copies, 1),
    description: stringField(record.description),
    userName: stringField(record.userName),
    userEmail: stringField(record.userEmail),
    image,
    dateAdded: stringField(record.dateAdded),
  }
}

/**
 * Reads the books served by the BookNook API.
 *
 * This data is intentionally uncached: callers should stream it inside a
 * <Suspense> boundary (see `FeatureCards` and the My Books page). If the API
 * is unavailable or returns an unexpected shape, the bundled fallback keeps
 * the page usable.
 */
export async function getBooks(): Promise<Book[]> {
  try {
    const response = await fetch(`${API_URL}/books`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    })

    if (!response.ok) return fallbackBooks

    const data: unknown = await response.json()
    if (!Array.isArray(data)) return fallbackBooks

    const books = data
      .map((item, index) => normalizeBook(item, index))
      .filter((book): book is Book => book !== null)

    return books.length > 0 ? books : fallbackBooks
  } catch {
    return fallbackBooks
  }
}

/**
 * Reads one book from `GET /books/:id`.
 *
 * Returns `null` when the book does not exist (404) so the route can call
 * `notFound()`. Network/timeout/server failures throw, letting the route's
 * `error.tsx` boundary offer a retry.
 */
export async function getBook(id: string): Promise<Book | null> {
  const bookId = id.trim()
  if (!bookId) return null

  const response = await fetch(
    `${API_URL}/books/${encodeURIComponent(bookId)}`,
    {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    }
  )

  if (response.status === 404) return null

  if (!response.ok) {
    throw new Error(`Failed to load book (${response.status})`)
  }

  const data: unknown = await response.json()
  const value =
    data && typeof data === "object" && !Array.isArray(data) && "book" in data
      ? (data as Record<string, unknown>).book
      : data

  return normalizeBook(value, 0)
}

const NEW_ARRIVALS_LIMIT = 9

/**
 * Sorts books so the most recently added/updated entry comes first.
 * Missing or invalid dates sort last without throwing.
 */
export function sortByLatest(books: Book[]): Book[] {
  return [...books].sort((a, b) => {
    const aTime = Date.parse(a.dateAdded) || 0
    const bTime = Date.parse(b.dateAdded) || 0
    return bTime - aTime
  })
}

/** Newest books for the home page “New Arrivals” rail. */
export async function getNewArrivals(): Promise<Book[]> {
  const books = await getBooks()

  return sortByLatest(books).slice(0, NEW_ARRIVALS_LIMIT)
}

export type BorrowStatus = "borrowed" | "returned"

/**
 * A borrow record from `GET /borrows`.
 *
 * `borrowDate` and `returnDate` are plain `YYYY-MM-DD` strings (the API stores
 * the loan window, not timestamps), so format them with a fixed timezone.
 */
export type Borrow = {
  _id: string
  bookId: string
  bookTitle: string
  bookAuthor: string
  bookImage: string
  category: string
  userName: string
  userEmail: string
  borrowDate: string
  returnDate: string
  status: BorrowStatus
}

/** Body sent to `POST /borrows`; the API adds `_id` and defaults `status`. */
export type NewBorrow = Omit<Borrow, "_id" | "status">

function normalizeBorrow(value: unknown, index: number): Borrow | null {
  if (!value || typeof value !== "object") return null

  const record = value as Record<string, unknown>
  const bookTitle = stringField(record.bookTitle)
  const bookId = stringField(record.bookId)

  if (!bookTitle && !bookId) return null

  return {
    _id: stringField(record._id) || `borrow-${index}`,
    bookId,
    bookTitle: bookTitle || "Untitled book",
    bookAuthor: stringField(record.bookAuthor),
    bookImage: stringField(record.bookImage),
    category: stringField(record.category),
    userName: stringField(record.userName),
    userEmail: stringField(record.userEmail),
    borrowDate: stringField(record.borrowDate),
    returnDate: stringField(record.returnDate),
    status: record.status === "returned" ? "returned" : "borrowed",
  }
}

/**
 * Reads every borrow record. Returns an empty list when the API is down so the
 * My Borrows page can fall back to its empty state instead of crashing.
 */
export async function getBorrows(): Promise<Borrow[]> {
  try {
    const response = await fetch(`${API_URL}/borrows`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    })

    if (!response.ok) return []

    const data: unknown = await response.json()
    if (!Array.isArray(data)) return []

    return data
      .map((item, index) => normalizeBorrow(item, index))
      .filter((borrow): borrow is Borrow => borrow !== null)
  } catch {
    return []
  }
}

async function readApiError(response: Response) {
  try {
    const body = (await response.json()) as { message?: unknown }
    if (typeof body?.message === "string" && body.message.trim()) {
      return body.message
    }
  } catch {
    // The error body was empty or not JSON — fall through to the status text.
  }

  return `Request failed (${response.status})`
}

/** Creates a borrow record. Throws with the API message on failure. */
export async function createBorrow(input: NewBorrow): Promise<Borrow> {
  const response = await fetch(`${API_URL}/borrows`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, status: "borrowed" }),
  })

  if (!response.ok) throw new Error(await readApiError(response))

  // `POST /borrows` answers with the Mongo insert result, not the document.
  const result = (await response.json()) as { insertedId?: unknown }
  const insertedId = stringField(result?.insertedId)

  const created = normalizeBorrow(
    { ...input, _id: insertedId, status: "borrowed" },
    0
  )

  if (!created) {
    throw new Error("The borrow was saved but the response could not be read.")
  }

  return created
}

/** Marks a borrow as returned (`PATCH /borrows/:_id`). */
export async function returnBorrow(id: string): Promise<void> {
  const response = await fetch(
    `${API_URL}/borrows/${encodeURIComponent(id)}`,
    { method: "PATCH" }
  )

  if (!response.ok) throw new Error(await readApiError(response))
}

/** Deletes a borrow record (`DELETE /borrows/:_id`). */
export async function deleteBorrow(id: string): Promise<void> {
  const response = await fetch(
    `${API_URL}/borrows/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  )

  if (!response.ok) throw new Error(await readApiError(response))
}

/**
 * Creates a book from the multipart form (`POST /books`).
 *
 * The raw `FormData` is sent as-is so the file input uploads without manual
 * encoding. Returns the new id when the API reports it, otherwise `null`.
 */
export async function createBook(form: FormData): Promise<string | null> {
  const response = await fetch(`${API_URL}/books`, {
    method: "POST",
    body: form,
  })

  if (!response.ok) throw new Error(await readApiError(response))

  const result = (await response.json().catch(() => null)) as {
    result?: { insertedId?: unknown }
  } | null

  return stringField(result?.result?.insertedId) || null
}

/**
 * Edits a book (`PATCH /books/:id`).
 *
 * Only the fields present in `form` change; when no image is attached the
 * server keeps the existing picture. Returns the saved book.
 */
export async function updateBook(id: string, form: FormData): Promise<Book> {
  const response = await fetch(
    `${API_URL}/books/${encodeURIComponent(id)}`,
    { method: "PATCH", body: form }
  )

  if (!response.ok) throw new Error(await readApiError(response))

  const data: unknown = await response.json().catch(() => null)
  const updated = normalizeBook(data, 0)

  if (!updated) {
    throw new Error("The book was saved but the response could not be read.")
  }

  return updated
}

/** Deletes a book (`DELETE /books/:id`). */
export async function deleteBook(id: string): Promise<void> {
  const response = await fetch(
    `${API_URL}/books/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  )

  if (!response.ok) throw new Error(await readApiError(response))
}
