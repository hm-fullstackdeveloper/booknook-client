import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { BookOpen } from "lucide-react"

import {
  BooksGridSkeleton,
  FeaturedBooksGrid,
} from "@/components/home/feature-cards"
import { EmptyState } from "@/components/layout/empty-state"
import { PageHeader, PageShell } from "@/components/layout/page-shell"
import { buttonVariants } from "@/components/ui/button"
import { getBooks, getBorrows, sortByLatest } from "@/lib/api"

export const metadata: Metadata = {
  title: "All Books",
}

export default function BooksPage() {
  return (
    <PageShell>
      <PageHeader
        title="All Books"
        description="Every book shared by the BookNook community, all in one place."
      />
      <Suspense fallback={<BooksGridSkeleton count={6} />}>
        <BooksContent />
      </Suspense>
    </PageShell>
  )
}

async function BooksContent() {
  const [books, borrows] = await Promise.all([getBooks(), getBorrows()])

  if (books.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen />}
        title="The shelves are being stocked"
        description="The catalog will show up here as soon as the first books are added."
      >
        <Link href="/add-book" className={buttonVariants({ size: "sm" })}>
          Add a book
        </Link>
      </EmptyState>
    )
  }

  // Availability is derived, never stored twice: total copies minus the
  // records that are still borrowed. The details page uses the same rule.
  const activeBorrowCounts: Record<string, number> = {}
  for (const borrow of borrows) {
    if (borrow.status !== "borrowed") continue
    activeBorrowCounts[borrow.bookId] =
      (activeBorrowCounts[borrow.bookId] ?? 0) + 1
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Total Books:{" "}
        <span className="font-semibold text-foreground">{books.length}</span>
      </p>
      <FeaturedBooksGrid
        books={sortByLatest(books)}
        activeBorrowCounts={activeBorrowCounts}
      />
    </div>
  )
}
