"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { BookCheck, BookOpen, BookX, Loader2 } from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
import { useBorrowSync } from "@/components/providers/borrow-sync-provider"
import { Button } from "@/components/ui/button"
import { createBorrow, type Book } from "@/lib/api"
import toast from "react-hot-toast"

const LOAN_DAYS = 14

type ActiveBorrow = {
  _id: string
  userEmail: string
}

function toDateInput(date: Date) {
  return date.toISOString().slice(0, 10)
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

/**
 * Borrow action for the book details page.
 *
 * A reader may hold only one copy of a given book: the button switches to
 * “Already Borrowed” and explains the limit instead of posting a second
 * record. When every copy is out it shows “No Copies Available”.
 */
export function BorrowButton({
  book,
  activeBorrows,
}: {
  book: Book
  activeBorrows: ActiveBorrow[]
}) {
  const { user } = useAuth()
  const { version, notifyBorrowChange } = useBorrowSync()
  const router = useRouter()
  const [created, setCreated] = React.useState<ActiveBorrow[]>([])
  const [pending, setPending] = React.useState(false)
  const lastSeenVersion = React.useRef(version)

  // Returning a book on another route changes availability here too. Refresh
  // the server-rendered data when this page becomes visible again.
  React.useEffect(() => {
    if (lastSeenVersion.current === version) return

    lastSeenVersion.current = version
    React.startTransition(() => router.refresh())
  }, [version, router])

  // Server data is the base; borrows created in this visit layer on top so the
  // button updates instantly without duplicating records after a refresh.
  const borrows = React.useMemo(() => {
    const seen = new Set(activeBorrows.map((borrow) => borrow._id))
    return [
      ...activeBorrows,
      ...created.filter((borrow) => !seen.has(borrow._id)),
    ]
  }, [activeBorrows, created])

  const myEmail = user?.email.trim().toLowerCase() ?? ""
  const alreadyBorrowed =
    myEmail !== "" &&
    borrows.some(
      (borrow) => borrow.userEmail.trim().toLowerCase() === myEmail
    )
  const remaining = Math.max(book.copies - borrows.length, 0)
  const unavailable = !alreadyBorrowed && remaining === 0

  async function handleBorrow() {
    if (!user) return

    if (alreadyBorrowed) {
      toast(`You already borrowed “${book.title}”.`, {
        id: "borrow-limit",
        icon: "📚",
      })
      return
    }

    if (remaining === 0) {
      toast.error("No copies available right now.", { id: "borrow-copies" })
      return
    }

    setPending(true)

    try {
      const borrowedOn = new Date()
      const dueOn = new Date(borrowedOn)
      dueOn.setDate(dueOn.getDate() + LOAN_DAYS)

      const record = await createBorrow({
        bookId: book._id,
        bookTitle: book.title,
        bookAuthor: book.author,
        bookImage: book.image,
        category: book.category,
        userName: user.name,
        userEmail: user.email,
        borrowDate: toDateInput(borrowedOn),
        returnDate: toDateInput(dueOn),
      })

      setCreated((current) => [
        ...current,
        { _id: record._id, userEmail: user.email },
      ])

      toast.success(
        `“${book.title}” is yours until ${formatDate(toDateInput(dueOn))}.`,
        { id: "borrow" }
      )

      // Refresh every view that derives availability (this page and the
      // All Books grid) without flashing the Suspense fallback.
      notifyBorrowChange()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't borrow the book.",
        { id: "borrow" }
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto">
      <Button
        type="button"
        size="lg"
        variant={alreadyBorrowed || unavailable ? "outline" : "default"}
        onClick={handleBorrow}
        disabled={pending}
        className="h-12 w-full justify-center rounded-full px-6 text-base font-semibold sm:w-auto"
      >
        {pending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : alreadyBorrowed ? (
          <BookCheck aria-hidden="true" />
        ) : unavailable ? (
          <BookX aria-hidden="true" />
        ) : (
          <BookOpen aria-hidden="true" />
        )}
        {alreadyBorrowed
          ? "Already Borrowed"
          : unavailable
            ? "No Copies Available"
            : "Borrow This Book"}
      </Button>

      <p
        className="text-xs leading-5 text-muted-foreground"
        aria-live="polite"
      >
        {alreadyBorrowed
          ? "You already have this book — return it to borrow again."
          : unavailable
            ? "Every copy is currently borrowed."
            : `${remaining} of ${book.copies} ${
                book.copies === 1 ? "copy" : "copies"
              } available · ${LOAN_DAYS}-day loan`}
      </p>
    </div>
  )
}
