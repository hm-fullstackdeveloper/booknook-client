import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense, type ReactNode } from "react"
import {
  ArrowLeft,
  BookCopy,
  CalendarDays,
  Mail,
  UserRound,
} from "lucide-react"

import { RequireAuth } from "@/components/auth/require-auth"
import { CardImage } from "@/components/home/feature-cards/card-image"
import { PageShell } from "@/components/layout/page-shell"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getBook, getBorrows } from "@/lib/api"
import { getInitials } from "@/lib/auth"
import { cn } from "@/lib/utils"

import { BorrowButton } from "./borrow-button"
import { BookActions } from "./book-actions"

export const metadata: Metadata = {
  title: "Book Details",
}

export default function BookDetailsPage({ params }: PageProps<"/books/[id]">) {
  return (
    <RequireAuth>
      <PageShell>
        <Suspense fallback={<BookDetailsSkeleton />}>
          <BookDetails params={params} />
        </Suspense>
      </PageShell>
    </RequireAuth>
  )
}

async function BookDetails({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [book, borrows] = await Promise.all([getBook(id), getBorrows()])

  if (!book) notFound()

  const activeBorrows = borrows.filter(
    (borrow) => borrow.bookId === book._id && borrow.status === "borrowed"
  )
  const remainingCopies = Math.max(book.copies - activeBorrows.length, 0)

  return (
    <div className="flex flex-col gap-7">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-sm text-muted-foreground"
      >
        <Link
          href="/books"
          className="font-medium transition-colors hover:text-foreground"
        >
          All Books
        </Link>
        <span aria-hidden="true">/</span>
        <span className="line-clamp-1 text-foreground">{book.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
        <Card className="overflow-hidden rounded-[1.75rem] py-0">
          <div className="relative aspect-[3/4] overflow-hidden bg-muted">
            <CardImage
              src={book.image}
              alt={book.title}
              sizes="(min-width: 1024px) 416px, 100vw"
            />
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="rounded-full px-3.5 py-1 text-sm">
                  {book.category}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Added {formatAdded(book.dateAdded)}
                </span>
              </div>

              <BookActions book={book} />
            </div>

            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              {book.title}
            </h1>

            <p className="flex items-center gap-2 text-base text-muted-foreground">
              <UserRound className="size-4 shrink-0" aria-hidden="true" />
              {book.author}
            </p>
          </div>

          {book.description ? (
            <p className="max-w-2xl text-base leading-7 text-muted-foreground">
              {book.description}
            </p>
          ) : null}

          <dl className="grid gap-3 sm:grid-cols-2">
            <InfoTile
              icon={<BookCopy aria-hidden="true" />}
              label="Available"
              value={
                remainingCopies > 0
                  ? copyCount(remainingCopies)
                  : "No copies available"
              }
            />
            <InfoTile
              icon={<CalendarDays aria-hidden="true" />}
              label="Added on"
              value={formatAdded(book.dateAdded)}
            />

            <div className="flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3 sm:col-span-2">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
              >
                {getInitials(book.userName || "BookNook Reader")}
              </span>
              <div className="min-w-0">
                <dt className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                  Added by
                </dt>
                <dd className="flex flex-col text-sm font-semibold sm:flex-row sm:items-center sm:gap-2">
                  <span className="truncate">
                    {book.userName || "BookNook member"}
                  </span>
                  {book.userEmail ? (
                    <a
                      href={`mailto:${book.userEmail}`}
                      className="flex items-center gap-1.5 truncate font-normal text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                      {book.userEmail}
                    </a>
                  ) : null}
                </dd>
              </div>
            </div>
          </dl>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <BorrowButton
              book={book}
              activeBorrows={activeBorrows.map(({ _id, userEmail }) => ({
                _id,
                userEmail,
              }))}
            />
            <Link
              href="/books"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 shrink-0 justify-center rounded-full px-6 text-base font-semibold"
              )}
            >
              <ArrowLeft aria-hidden="true" />
              Back to Books
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoTile({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3">
      <span className="shrink-0 text-muted-foreground [&_svg]:size-4">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="truncate text-sm font-semibold">{value}</dd>
      </div>
    </div>
  )
}

function copyCount(copies: number) {
  return `${copies} ${copies === 1 ? "copy" : "copies"} available`
}

function formatAdded(value: string) {
  if (!value) return "Recently added"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Recently added"

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

function BookDetailsSkeleton() {
  return (
    <div
      className="flex flex-col gap-7"
      aria-busy="true"
      aria-hidden="true"
    >
      <Skeleton className="h-4 w-48" />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
        <Skeleton className="aspect-[3/4] w-full rounded-[1.75rem]" />

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-7 w-28 rounded-full" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
          </div>

          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />

          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl sm:col-span-2" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Skeleton className="h-12 w-full rounded-full sm:w-44" />
            <Skeleton className="h-12 w-full rounded-full sm:w-40" />
          </div>
        </div>
      </div>
    </div>
  )
}
