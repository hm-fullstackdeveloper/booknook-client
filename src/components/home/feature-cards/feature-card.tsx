"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  BookCopy,
  BookOpen,
  Heart,
  Share2,
  Sparkles,
  UserRound,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { toast } from "react-hot-toast"
import type { Book } from "@/lib/api"
import { cn } from "@/lib/utils"

import { CardImage } from "./card-image"
import { getCardTheme } from "./card-theme"

export function FeatureCard({
  book,
  themeIndex,
  popular = false,
  selected = false,
  onSelect,
  availableCopies,
}: {
  book: Book
  themeIndex: number
  popular?: boolean
  selected?: boolean
  onSelect?: () => void
  /** Derived availability for All Books; omitted elsewhere to keep totals. */
  availableCopies?: number
}) {
  const theme = getCardTheme(themeIndex)
  const [liked, setLiked] = React.useState(false)
  const copies = availableCopies ?? book.copies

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
    <Card
      role="group"
      aria-label={`${book.title} by ${book.author}`}
      aria-current={selected ? "true" : undefined}
      data-selected={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return
        if (event.key !== "Enter" && event.key !== " ") return

        event.preventDefault()
        onSelect?.()
      }}
      className={cn(
        "group/card relative h-full cursor-pointer gap-0 overflow-hidden rounded-[1.75rem] bg-white py-0 outline-none transition duration-300 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-1 [--card-spacing:--spacing(6)]",
        theme.card,
        selected && theme.selected
      )}
    >
      <div className="relative aspect-[7/6] overflow-hidden">
        <CardImage
          src={book.image}
          alt={book.title}
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover/card:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-transparent"
        />

        <Badge
          className={cn(
            "absolute top-4 left-4 z-20 h-10 max-w-[70%] truncate rounded-full border-0 px-4 text-base font-semibold text-white shadow-sm",
            theme.badge
          )}
        >
          {book.category}
        </Badge>

        {popular ? (
          <PopularRibbon />
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setLiked((current) => !current)}
            aria-label={
              liked
                ? `Remove ${book.title} from favourites`
                : `Save ${book.title} to favourites`
            }
            aria-pressed={liked}
            className="absolute top-4 right-4 z-20 size-10 rounded-full bg-white/85 text-neutral-700 shadow-sm backdrop-blur hover:bg-white"
          >
            <Heart
              aria-hidden="true"
              className={cn("size-5", liked && "fill-rose-500 text-rose-500")}
            />
          </Button>
        )}

        <div
          aria-hidden="true"
          className={cn("absolute inset-x-0 -bottom-px z-10 h-14", theme.wave)}
        >
          <svg
            viewBox="0 0 400 56"
            preserveAspectRatio="none"
            className="size-full"
            fill="currentColor"
          >
            <path d="M0 34C52 8 110 50 172 34C238 17 300 44 400 22V56H0V34Z" />
          </svg>
        </div>
      </div>

      <div
        className={cn(
          "relative z-10 flex flex-1 flex-col bg-gradient-to-b to-white",
          theme.body
        )}
      >
        <CardHeader className="gap-2.5 pt-6">
          <CardTitle
            role="heading"
            aria-level={3}
            className="font-heading text-[1.75rem] leading-tight font-semibold tracking-tight text-neutral-950"
          >
            {book.title}
          </CardTitle>

          <div className="flex items-center gap-2 text-base text-neutral-600">
            <UserRound className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{book.author}</span>
          </div>

          {book.description ? (
            <CardDescription className="line-clamp-2 pt-1 text-base leading-6 text-neutral-600">
              {book.description}
            </CardDescription>
          ) : null}
        </CardHeader>

        <CardContent className="flex flex-1 flex-col pt-4 pb-6">
          <div
            className={cn(
              "flex items-center gap-2 text-base font-semibold",
              theme.accent
            )}
          >
            <BookCopy className="size-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              Available: {copies} {copies === 1 ? "copy" : "copies"}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "h-px min-w-6 flex-1 bg-gradient-to-r to-transparent",
                theme.rule
              )}
            />
          </div>

          <div className="mt-auto flex items-center gap-3 pt-5">
            <Link
              href={`/books/${book._id}`}
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 flex-1 justify-center rounded-full border-0 px-4 text-base font-semibold shadow-sm hover:opacity-90",
                theme.button
              )}
            >
              <BookOpen aria-hidden="true" />
              View Details
              <ArrowRight aria-hidden="true" />
            </Link>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={handleShare}
              aria-label={`Share ${book.title}`}
              className="size-12 shrink-0 rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            >
              <Share2 aria-hidden="true" />
            </Button>
          </div>
        </CardContent>
      </div>
    </Card>
  )
}

function PopularRibbon() {
  return (
    <div className="absolute top-0 right-0 z-20 h-32 w-32 overflow-hidden">
      <span className="absolute top-6 -right-16 flex w-56 rotate-45 items-center justify-center gap-1.5 bg-gradient-to-r from-[#6d28d9] to-[#8b5cf6] py-2.5 text-sm font-semibold tracking-wide text-white shadow-md">
        <Sparkles className="size-4" aria-hidden="true" />
        Popular
      </span>
    </div>
  )
}
