"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { useBorrowSync } from "@/components/providers/borrow-sync-provider"
import type { Book } from "@/lib/api"

import { FeatureCard } from "./feature-card"

/**
 * Renders every book returned by the API and keeps one card highlighted.
 * The selected card is the only one that shows a coloured border, and the
 * middle card of the first row carries the “Popular” ribbon.
 *
 * When `activeBorrowCounts` is passed (All Books page), each card also shows
 * the derived number of available copies instead of the stored total.
 */
export function FeaturedBooksGrid({
  books,
  activeBorrowCounts,
}: {
  books: Book[]
  activeBorrowCounts?: Record<string, number>
}) {
  const [selectedId, setSelectedId] = React.useState(
    () => books[1]?._id ?? books[0]?._id ?? ""
  )
  const router = useRouter()
  const { version } = useBorrowSync()
  const lastSeenVersion = React.useRef(version)

  // Borrow/return happens on another route, so this grid can stay mounted
  // with stale server data. Refresh it once when it becomes visible again.
  React.useEffect(() => {
    if (!activeBorrowCounts) return
    if (lastSeenVersion.current === version) return

    lastSeenVersion.current = version
    router.refresh()
  }, [activeBorrowCounts, version, router])

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {books.map((book, index) => {
        const availableCopies = activeBorrowCounts
          ? Math.max(book.copies - (activeBorrowCounts[book._id] ?? 0), 0)
          : undefined

        return (
          <FeatureCard
            key={book._id}
            book={book}
            themeIndex={index}
            popular={index === 1}
            selected={book._id === selectedId}
            onSelect={() => setSelectedId(book._id)}
            availableCopies={availableCopies}
          />
        )
      })}
    </div>
  )
}
