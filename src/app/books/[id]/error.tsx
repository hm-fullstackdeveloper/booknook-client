"use client"

import Link from "next/link"
import { AlertTriangle } from "lucide-react"

import { EmptyState } from "@/components/layout/empty-state"
import { PageShell } from "@/components/layout/page-shell"
import { Button, buttonVariants } from "@/components/ui/button"

export default function BookDetailsError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <PageShell>
      <EmptyState
        icon={<AlertTriangle />}
        title="We could not load this book"
        description="Something went wrong while reaching the BookNook API. Please try again in a moment."
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button type="button" size="sm" onClick={reset}>
            Try again
          </Button>
          <Link
            href="/books"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Back to Books
          </Link>
        </div>
      </EmptyState>
    </PageShell>
  )
}
