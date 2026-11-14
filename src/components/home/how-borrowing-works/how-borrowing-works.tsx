import { BookMarked, Search, Undo2 } from "lucide-react"

import { PageShell } from "@/components/layout/page-shell"

import { BorrowingStepCard } from "./borrowing-step-card"

const steps = [
  {
    icon: Search,
    title: "Find a Book",
    description:
      "Browse the shelves or search by title. Every available copy is listed by a reader near you.",
  },
  {
    icon: BookMarked,
    title: "Borrow It",
    description:
      "Request the copy you want and arrange a pickup with the owner. No forms, no fees.",
  },
  {
    icon: Undo2,
    title: "Return It",
    description:
      "Finish the book, hand it back on time and keep the shelf moving for the next reader.",
  },
]

export function HowBorrowingWorks() {
  return (
    <section
      aria-labelledby="how-borrowing-works-heading"
      className="relative overflow-hidden bg-background"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-[#4f9d47]/10 blur-[120px]"
      />

      <PageShell className="relative gap-10 py-16 sm:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#4f9d47]/30 bg-[#4f9d47]/10 px-3.5 py-1.5 text-xs font-medium text-[#2f6b2f]">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-[#4f9d47]"
            />
            Borrowing, simplified
          </span>

          <h2
            id="how-borrowing-works-heading"
            className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            How Borrowing Works
          </h2>

          <p className="text-sm leading-6 text-muted-foreground sm:text-base">
            Three steps. No library card needed.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <BorrowingStepCard
              key={step.title}
              step={index + 1}
              icon={step.icon}
              title={step.title}
              description={step.description}
            />
          ))}
        </div>
      </PageShell>
    </section>
  )
}
