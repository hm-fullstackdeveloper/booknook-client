"use client"

import * as React from "react"
import Link from "next/link"
import {
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  HandCoins,
  Info,
  Loader2,
  Trash2,
  Undo2,
  UserRound,
} from "lucide-react"

import { CardImage } from "@/components/home/feature-cards/card-image"
import { EmptyState } from "@/components/layout/empty-state"
import { useAuth } from "@/components/providers/auth-provider"
import { useBorrowSync } from "@/components/providers/borrow-sync-provider"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardTitle } from "@/components/ui/card"
import { toast } from "react-hot-toast"
import {
  deleteBorrow,
  returnBorrow,
  type Borrow,
} from "@/lib/api"
import { cn } from "@/lib/utils"

function formatDate(value: string) {
  if (!value) return "—"

  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value

  // Fixed locale + timezone keeps the server and client output identical.
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

function dueTime(borrow: Borrow) {
  const parsed = Date.parse(`${borrow.returnDate}T00:00:00Z`)
  return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY
}

function isOverdue(borrow: Borrow) {
  if (borrow.status !== "borrowed") return false
  if (!borrow.returnDate) return false

  const endOfDueDay = dueTime(borrow) + 24 * 60 * 60 * 1000
  return endOfDueDay < Date.now()
}

type BorrowPatch = "returned" | "deleted"

export function BorrowsList({ borrows }: { borrows: Borrow[] }) {
  const { user } = useAuth()
  const { notifyBorrowChange } = useBorrowSync()
  const [patches, setPatches] = React.useState<Record<string, BorrowPatch>>({})
  const [busyId, setBusyId] = React.useState<string | null>(null)

  // Server data stays the source of truth; return/delete actions layer a small
  // patch on top so the list updates without refetching.
  const mine = React.useMemo(() => {
    if (!user) return []

    const email = user.email.trim().toLowerCase()

    return borrows
      .filter((borrow) => borrow.userEmail.trim().toLowerCase() === email)
      .filter((borrow) => patches[borrow._id] !== "deleted")
      .map((borrow) =>
        patches[borrow._id] === "returned"
          ? { ...borrow, status: "returned" as const }
          : borrow
      )
  }, [borrows, patches, user])

  if (!user) return null

  const active = mine
    .filter((borrow) => borrow.status === "borrowed")
    .sort((a, b) => dueTime(a) - dueTime(b))
  const history = mine
    .filter((borrow) => borrow.status === "returned")
    .sort((a, b) => dueTime(b) - dueTime(a))

  if (mine.length === 0) {
    return (
      <EmptyState
        icon={<HandCoins />}
        title="No borrows yet"
        description="When you borrow a book it shows up here with its due date, along with everything you have already returned."
      >
        <Link href="/books" className={buttonVariants({ size: "sm" })}>
          Browse books
        </Link>
      </EmptyState>
    )
  }

  async function handleReturn(borrow: Borrow) {
    setBusyId(borrow._id)

    try {
      await returnBorrow(borrow._id)
      setPatches((current) => ({ ...current, [borrow._id]: "returned" }))
      // Availability went up on the All Books card and the details page.
      notifyBorrowChange()
      toast.success(`“${borrow.bookTitle}” is back on the shelf.`, {
        id: "borrow-return",
      })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't return the book.",
        { id: "borrow-return" }
      )
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(borrow: Borrow) {
    setBusyId(borrow._id)

    try {
      await deleteBorrow(borrow._id)
      setPatches((current) => ({ ...current, [borrow._id]: "deleted" }))
      // Removing an active record also frees its copy.
      if (borrow.status === "borrowed") notifyBorrowChange()
      toast.success(`“${borrow.bookTitle}” removed from your borrows.`, {
        id: "borrow-delete",
      })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't delete the record.",
        { id: "borrow-delete" }
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<BookMarked aria-hidden="true" />}
          label="Currently borrowed"
          value={active.length}
        />
        <StatCard
          icon={<CheckCircle2 aria-hidden="true" />}
          label="Returned"
          value={history.length}
        />
        <StatCard
          icon={<Clock aria-hidden="true" />}
          label="Overdue"
          value={active.filter(isOverdue).length}
        />
      </div>

      <section className="flex flex-col gap-4" aria-labelledby="active-borrows">
        <h2
          id="active-borrows"
          className="font-heading text-lg font-semibold tracking-tight"
        >
          Currently borrowed
        </h2>

        {active.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-border/70 bg-muted/30 px-5 py-4 text-sm text-muted-foreground">
            <Info className="size-4 shrink-0" aria-hidden="true" />
            You have no books out right now. Borrow one from the catalog and it
            will appear here.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {active.map((borrow) => (
              <BorrowCard
                key={borrow._id}
                borrow={borrow}
                busy={busyId === borrow._id}
                onReturn={() => handleReturn(borrow)}
                onDelete={() => handleDelete(borrow)}
              />
            ))}
          </div>
        )}
      </section>

      {history.length > 0 ? (
        <section className="flex flex-col gap-4" aria-labelledby="borrow-history">
          <h2
            id="borrow-history"
            className="font-heading text-lg font-semibold tracking-tight"
          >
            Reading history
          </h2>

          <div className="flex flex-col gap-4">
            {history.map((borrow) => (
              <BorrowCard
                key={borrow._id}
                borrow={borrow}
                busy={busyId === borrow._id}
                onDelete={() => handleDelete(borrow)}
              />
            ))}
          </div>
        </section>
      ) : null}

      <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-dashed border-border/70 bg-muted/30 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="font-heading text-lg font-semibold">Find your next read</p>
          <p className="text-sm leading-6 text-muted-foreground">
            Each borrow is a 14-day loan. Return a book early so another reader
            can pick it up.
          </p>
        </div>
        <Link
          href="/books"
          className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-5")}
        >
          Browse books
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

function BorrowCard({
  borrow,
  busy,
  onReturn,
  onDelete,
}: {
  borrow: Borrow
  busy: boolean
  onReturn?: () => void
  onDelete: () => void
}) {
  const overdue = isOverdue(borrow)
  const returned = borrow.status === "returned"
  const hasBookPage = /^[0-9a-f]{24}$/i.test(borrow.bookId)

  return (
    <Card className="gap-0 overflow-hidden rounded-[1.5rem] py-0 sm:flex-row">
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-muted sm:aspect-auto sm:w-40">
        <CardImage
          src={borrow.bookImage}
          alt={borrow.bookTitle}
          sizes="(min-width: 640px) 10rem, 100vw"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <CardTitle
              role="heading"
              aria-level={3}
              className="font-heading text-xl leading-tight font-semibold tracking-tight"
            >
              {borrow.bookTitle}
            </CardTitle>
            {borrow.bookAuthor ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <UserRound className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{borrow.bookAuthor}</span>
              </p>
            ) : null}
          </div>

          <Badge
            variant={returned ? "secondary" : overdue ? "destructive" : "default"}
            className="h-6 rounded-full px-2.5"
          >
            {returned ? "Returned" : overdue ? "Overdue" : "Borrowed"}
          </Badge>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <InfoTile
            icon={<CalendarDays aria-hidden="true" />}
            label="Borrowed on"
            value={formatDate(borrow.borrowDate)}
          />
          <InfoTile
            icon={<Clock aria-hidden="true" />}
            label={returned ? "Was due" : "Due on"}
            value={formatDate(borrow.returnDate)}
            highlight={overdue}
          />
          <InfoTile
            icon={<BookMarked aria-hidden="true" />}
            label="Status"
            value={returned ? "Returned to the shelf" : "On your shelf"}
          />
        </dl>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          {onReturn ? (
            <Button
              type="button"
              size="lg"
              onClick={onReturn}
              disabled={busy}
              className="h-11 rounded-full px-5 text-sm font-semibold"
            >
              {busy ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Undo2 aria-hidden="true" />
              )}
              Return Book
            </Button>
          ) : null}

          {hasBookPage ? (
            <Link
              href={`/books/${borrow.bookId}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-full px-5 text-sm font-semibold"
              )}
            >
              <BookOpen aria-hidden="true" />
              View book
            </Link>
          ) : null}

          <DeleteBorrowDialog
            title={borrow.bookTitle}
            busy={busy}
            onConfirm={onDelete}
          />
        </div>
      </div>
    </Card>
  )
}

function DeleteBorrowDialog({
  title,
  busy,
  onConfirm,
}: {
  title: string
  busy: boolean
  onConfirm: () => void
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="h-11 rounded-full px-4 text-sm font-semibold text-muted-foreground hover:text-destructive"
          />
        }
      >
        <Trash2 aria-hidden="true" />
        Delete
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash2 aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete this borrow record?</AlertDialogTitle>
          <AlertDialogDescription>
            “{title}” will disappear from your borrow list. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={busy}
            onClick={() => {
              setOpen(false)
              onConfirm()
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function InfoTile({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: React.ReactNode
  label: string
  value: string
  highlight?: boolean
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
        <dd
          className={cn(
            "truncate text-sm font-semibold",
            highlight && "text-destructive"
          )}
        >
          {value}
        </dd>
      </div>
    </div>
  )
}
