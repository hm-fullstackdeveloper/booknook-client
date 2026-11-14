import { Blocks, BookOpen, FlaskConical, Landmark } from "lucide-react"

import { PageShell } from "@/components/layout/page-shell"

import { CategoryCard } from "./category-card"

const categories = [
  {
    icon: BookOpen,
    title: "Fiction",
    description: "Novels, short stories and imagined worlds to get lost in.",
  },
  {
    icon: FlaskConical,
    title: "Science",
    description: "Big ideas, discoveries and the way the world really works.",
  },
  {
    icon: Landmark,
    title: "History",
    description: "People, places and the moments that shaped the present.",
  },
  {
    icon: Blocks,
    title: "Kids",
    description: "Picture books and early reads for the youngest readers.",
  },
]

export function TopCategories() {
  return (
    <section
      aria-labelledby="top-categories-heading"
      className="relative overflow-hidden border-t border-border bg-background"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-[#4f9d47]/8 blur-[120px]"
      />

      <PageShell className="relative gap-10 py-16 sm:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#4f9d47]/30 bg-[#4f9d47]/10 px-3.5 py-1.5 text-xs font-medium text-[#2f6b2f]">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-[#4f9d47]"
            />
            Browse by shelf
          </span>

          <h2
            id="top-categories-heading"
            className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            Top Categories
          </h2>

          <p className="text-sm leading-6 text-muted-foreground sm:text-base">
            Pick a shelf and start reading.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.title}
              icon={category.icon}
              title={category.title}
              description={category.description}
            />
          ))}
        </div>
      </PageShell>
    </section>
  )
}
