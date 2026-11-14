import { PageShell } from "@/components/layout/page-shell"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

function BookCardSkeleton() {
  return (
    <Card className="gap-0 overflow-hidden rounded-[1.75rem] py-0">
      <Skeleton className="aspect-[7/6] w-full rounded-none" />
      <div className="flex flex-col gap-3 p-6">
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="flex items-center gap-3 pt-2">
          <Skeleton className="h-12 flex-1 rounded-full" />
          <Skeleton className="size-12 shrink-0 rounded-full" />
        </div>
      </div>
    </Card>
  )
}

export function BooksGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, index) => (
        <BookCardSkeleton key={index} />
      ))}
    </div>
  )
}

export function FeatureCardsSkeleton() {
  return (
    <section className="border-y bg-gradient-to-b from-[#f6f3ff] via-[#fbfaff] to-[#fff9f4]">
      <PageShell
        aria-busy="true"
        aria-hidden="true"
        className="gap-8 py-14 sm:py-16"
      >
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex items-center justify-center gap-3">
            <Skeleton className="size-10 rounded-lg sm:size-12" />
            <Skeleton className="h-10 w-52 rounded-full sm:h-11" />
          </div>
          <Skeleton className="h-12 w-full max-w-xl lg:h-16" />
          <Skeleton className="h-5 w-full max-w-lg" />
          <Skeleton className="h-12 w-44 rounded-full" />
        </div>

        <BooksGridSkeleton count={9} />
      </PageShell>
    </section>
  )
}
