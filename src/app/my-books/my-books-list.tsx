"use client"

import * as React from "react"
import Link from "next/link"
import {
  BookCopy,
  BookMarked,
  BookOpen,
  CalendarDays,
  Copy,
  Hash,
  Layers,
  Share2,
  UserRound,
} from "lucide-react"

import { CardImage } from "@/components/home/feature-cards/card-image"
import { getCardTheme } from "@/components/home/feature-cards/card-theme"
import { EmptyState } from "@/components/layout/empty-state"
import { useAuth } from "@/components/providers/auth-provider"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardTitle,
} from "@/components/ui/card"
import { toast } from "react-hot-toast"
import type { Book } from "@/lib/api"
import { cn } from "@/lib/utils"

function formatAdded(value: string) {
  if (!value) return "Recently added"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Recently added"

  // Fixed locale + timezone keeps the server and client output identical.
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

function copyCount(copies: number) {
  return `${copies} ${copies === 1 ? "copy" : "copies"}`
}

export function MyBooksList({ books }: { books: Book[] }) {
  const { user } = useAuth()

  const mine = React.useMemo(() => {
    if (!user) return []

    const email = user.email.trim().toLowerCase()
    const name = user.name.trim().toLowerCase()

    return books.filter((book) => {
      const bookEmail = book.userEmail.trim().toLowerCase()
      if (bookEmail) return bookEmail === email

      // Older entries may only carry the uploader name.
      return book.userName.trim().toLowerCase() === name
    })
  }, [books, user])

  if (!user) return null

  if (mine.length === 0) {
    return (
      <EmptyState
        icon={<BookMarked />}
        title="You have not added any books yet"
        description="Books added while signed in with this account show up here with their availability and details."
      >
        <Link href="/add-book" className={buttonVariants({ size: "sm" })}>
          Add a book
        </Link>
      </EmptyState>
    )
  }

  const totalCopies = mine.reduce((sum, book) => sum + book.copies, 0)
  const categoryCount = new Set(
    mine.map((book) => book.category.trim().toLowerCase()).filter(Boolean)
  ).size

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<BookMarked aria-hidden="true" />}
          label="Books shared"
          value={mine.length}
        />
        <StatCard
          icon={<BookCopy aria-hidden="true" />}
          label="Copies available"
          value={totalCopies}
        />
        <StatCard
          icon={<Layers aria-hidden="true" />}
          label="Categories"
          value={categoryCount}
        />
      </div>

      <div className="flex flex-col gap-5">
        {mine.map((book, index) => (
          <MyBookCard key={book._id} book={book} themeIndex={index} />
        ))}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-dashed border-border/70 bg-muted/30 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="font-heading text-lg font-semibold">Grow your shelf</p>
          <p className="text-sm leading-6 text-muted-foreground">
            Add another book and it will appear here instantly with its
            availability.
          </p>
        </div>
        <Link
          href="/add-book"
          className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-5")}
        >
          Add a book
        </Link>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
  return (
    <Card className="gap-0 rounded-2xl py-0">
      <div className="flex items-center gap-3 px-4 py-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary [&_svg]:size-5">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {label}
          </p>
          <p className="font-heading text-xl font-semibold tabular-nums">
            {value}
          </p>
        </div>
      </div>
    </Card>
  )
}

function MyBookCard({
  book,
  themeIndex,
}: {
  book: Book
  themeIndex: number
}) {
  const theme = getCardTheme(themeIndex)

  async function handleCopyDetails() {
    const details = [
      `${book.title} by ${book.author}`,
      `${book.category} · ${copyCount(book.copies)} available`,
      `Added ${formatAdded(book.dateAdded)} · BookNook ID ${book._id}`,
    ].join("\n")

    try {
      await navigator.clipboard.writeText(details)
      toast.success(`Details for “${book.title}” copied.`, { id: "copy" })
    } catch {
      toast.error("Your browser blocked clipboard access.", { id: "copy" })
    }
  }

  async function handleShare() {
    const url = `${window.location.origin}/books`

    try {
      if (navigator.share) {
        await navigator.share({
          title: book.title,
          text: book.description,
          url,
        })
        return
      }

      await navigator.clipboard.writeText(url)
      toast.success("Link copied — share it with a reader.", { id: "share" })
    } catch {
      // The share sheet or clipboard was dismissed — nothing to do.
    }
  }

  return (
    <Card className="group/book gap-0 overflow-hidden rounded-[1.75rem] py-0 md:flex-row">
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted md:aspect-auto md:w-64 lg:w-72">
        <CardImage
          src={book.image}
          alt={book.title}
          sizes="(min-width: 1024px) 18rem, (min-width: 768px) 16rem, 100vw"
          className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover/book:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
        />
        <Badge
          className={cn(
            "absolute top-4 left-4 z-10 h-9 max-w-[75%] truncate rounded-full border-0 px-4 text-sm font-semibold text-white shadow-sm",
            theme.badge
          )}
        >
          {book.category}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6 sm:p-7">
        <div className="space-y-1.5">
          <CardTitle
            role="heading"
            aria-level={2}
            className="font-heading text-2xl leading-tight font-semibold tracking-tight"
          >
            {book.title}
          </CardTitle>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <UserRound className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{book.author}</span>
          </p>
        </div>

        {book.description ? (
          <CardDescription className="line-clamp-2 text-sm leading-6">
            {book.description}
          </CardDescription>
        ) : null}

        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <InfoTile
            icon={<BookCopy aria-hidden="true" />}
            label="Availability"
            value={copyCount(book.copies)}
          />
          <InfoTile
            icon={<Layers aria-hidden="true" />}
            label="Category"
            value={book.category}
          />
          <InfoTile
            icon={<CalendarDays aria-hidden="true" />}
            label="Added on"
            value={formatAdded(book.dateAdded)}
          />
          <InfoTile
            icon={<Hash aria-hidden="true" />}
            label="Book ID"
            value={book._id.slice(-6).toUpperCase()}
            title={book._id}
          />
        </dl>

        <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pt-1 sm:flex sm:flex-wrap">
          <Link
            href="/books"
            className={cn(
              buttonVariants({ size: "lg" }),
              "col-start-1 row-start-1 h-11 w-full justify-center rounded-full border-0 px-5 text-sm font-semibold shadow-sm hover:opacity-90 sm:col-auto sm:row-auto sm:w-auto",
              theme.button
            )}
          >
            <BookOpen aria-hidden="true" />
            View in catalog
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={handleCopyDetails}
            className="col-span-2 row-start-2 h-11 w-full rounded-full px-4 text-sm font-semibold sm:col-auto sm:row-auto sm:w-auto"
          >
            <Copy aria-hidden="true" />
            Copy details
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={handleShare}
            aria-label={`Share ${book.title}`}
            className="col-start-2 row-start-1 size-11 shrink-0 rounded-full sm:col-auto sm:row-auto"
          >
            <Share2 aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

function InfoTile({
  icon,
  label,
  value,
  title,
}: {
  icon: React.ReactNode
  label: string
  value: string
  title?: string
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
        <dd className="truncate text-sm font-semibold" title={title}>
          {value}
        </dd>
      </div>
    </div>
  )
}
