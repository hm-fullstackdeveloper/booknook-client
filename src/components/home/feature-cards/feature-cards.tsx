import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"

import { PageShell } from "@/components/layout/page-shell"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getNewArrivals } from "@/lib/api"
import { cn } from "@/lib/utils"

import { FeaturedBooksGrid } from "./featured-books-grid"

export async function FeatureCards() {
  const books = await getNewArrivals()

  if (books.length === 0) return null

  return (
    <section className="border-y bg-gradient-to-b from-[#f6f3ff] via-[#fbfaff] to-[#fff9f4]">
      <PageShell
        aria-labelledby="new-arrivals-heading"
        className="gap-8 py-14 sm:py-16"
      >
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex items-center justify-center gap-3">
            <BookOpen
              className="size-10 shrink-0 text-[#2f7a4b] sm:size-12"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <Badge className="h-10 rounded-full border-0 bg-[#dff3e2] px-5 text-base font-semibold text-[#1c5f3f] hover:bg-[#dff3e2] sm:h-11 sm:px-6">
              Featured on BookNook
            </Badge>
          </div>

          <h2
            id="new-arrivals-heading"
            className="font-heading text-4xl font-semibold tracking-tight text-neutral-950 sm:text-5xl lg:text-6xl"
          >
            New Arrivals
          </h2>

          <p className="max-w-2xl text-base leading-7 text-neutral-600 sm:text-lg">
            The latest books added by the BookNook community. Pick a card to
            highlight it, or browse the full shelf.
          </p>

          <Link
            href="/books"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 w-fit rounded-full border-neutral-300 bg-white/70 px-6 text-sm font-semibold shadow-sm backdrop-blur hover:bg-white sm:px-7 sm:text-base"
            )}
          >
            Browse All Books
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>

        <FeaturedBooksGrid books={books} />

        <div className="flex justify-center">
          <Link
            href="/books"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 w-fit rounded-full px-7 text-sm font-semibold shadow-sm sm:text-base"
            )}
          >
            Show All Books
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </PageShell>
    </section>
  )
}
