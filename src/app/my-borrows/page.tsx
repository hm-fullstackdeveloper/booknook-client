import type { Metadata } from "next"
import { Suspense } from "react"

import { RequireAuth } from "@/components/auth/require-auth"
import { PageHeader, PageShell } from "@/components/layout/page-shell"
import { Skeleton } from "@/components/ui/skeleton"
import { getBorrows } from "@/lib/api"

import { BorrowsList } from "./borrows-list"

export const metadata: Metadata = {
  title: "My Borrows",
}

export default function MyBorrowsPage() {
  return (
    <RequireAuth>
      <PageShell>
        <PageHeader
          title="My Borrows"
          description="Books you are currently borrowing, plus your reading history."
        />
        <Suspense fallback={<BorrowsSkeleton />}>
          <BorrowsContent />
        </Suspense>
      </PageShell>
    </RequireAuth>
  )
}

async function BorrowsContent() {
  const borrows = await getBorrows()

  return <BorrowsList borrows={borrows} />
}

function BorrowsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-[76px] rounded-2xl" />
        <Skeleton className="h-[76px] rounded-2xl" />
        <Skeleton className="h-[76px] rounded-2xl" />
      </div>

      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-40 rounded-[1.5rem]" />
        ))}
      </div>
    </div>
  )
}
