import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { RequireAuth } from "@/components/auth/require-auth"
import { PageHeader, PageShell } from "@/components/layout/page-shell"
import { buttonVariants } from "@/components/ui/button"
import { getBooks } from "@/lib/api"

import { MyBooksList } from "./my-books-list"
import { MyBooksSkeleton } from "./my-books-skeleton"

export const metadata: Metadata = {
  title: "My Books",
}

export default function MyBooksPage() {
  return (
    <RequireAuth>
      <PageShell>
        <PageHeader
          title="My Books"
          description="Everything you have added with this account, with its availability and details in one place."
        >
          <Link href="/add-book" className={buttonVariants({ size: "sm" })}>
            Add a book
          </Link>
        </PageHeader>
        <Suspense fallback={<MyBooksSkeleton />}>
          <MyBooksContent />
        </Suspense>
      </PageShell>
    </RequireAuth>
  )
}

async function MyBooksContent() {
  const books = await getBooks()

  return <MyBooksList books={books} />
}
