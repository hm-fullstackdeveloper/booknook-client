import type { Metadata } from "next"
import Link from "next/link"
import { BookX, Library } from "lucide-react"

import { EmptyState } from "@/components/layout/empty-state"
import { PageShell } from "@/components/layout/page-shell"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Book not found",
}

export default function BookNotFound() {
  return (
    <PageShell>
      <EmptyState
        icon={<BookX />}
        title="Book not found"
        description="This book may have been removed, or the link is not valid. Head back to the catalog to keep browsing."
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link href="/books" className={buttonVariants({ size: "sm" })}>
            <Library aria-hidden="true" />
            Back to Books
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Go home
          </Link>
        </div>
      </EmptyState>
    </PageShell>
  )
}
