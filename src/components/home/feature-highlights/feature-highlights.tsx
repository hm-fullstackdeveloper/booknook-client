import { BookPlus, HandCoins, LibraryBig } from "lucide-react"

import { PageShell } from "@/components/layout/page-shell"

import { FeatureHighlightCard } from "./feature-highlight-card"

const features = [
  {
    icon: LibraryBig,
    title: "Browse the shelves",
    description:
      "Find your next read in a catalog shared by readers around you.",
  },
  {
    icon: BookPlus,
    title: "Share your books",
    description:
      "Add the books you own and make them available to other readers.",
  },
  {
    icon: HandCoins,
    title: "Borrow with ease",
    description:
      "Request a book, keep track of it and return it when you are done.",
  },
]

export function FeatureHighlights() {
  return (
    <PageShell>
      <div className="grid gap-4 sm:grid-cols-3">
        {features.map((feature) => (
          <FeatureHighlightCard key={feature.title} {...feature} />
        ))}
      </div>
    </PageShell>
  )
}
