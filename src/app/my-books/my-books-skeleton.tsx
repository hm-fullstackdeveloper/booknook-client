import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function MyBooksSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Card key={index} className="gap-0 rounded-2xl py-0">
            <div className="flex items-center gap-3 px-4 py-4">
              <Skeleton className="size-11 shrink-0 rounded-xl" />
              <div className="flex w-full flex-col gap-1.5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-10" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-5">
        {Array.from({ length: 2 }, (_, index) => (
          <Card
            key={index}
            className="gap-0 overflow-hidden rounded-[1.75rem] py-0 md:flex-row"
          >
            <Skeleton className="aspect-[16/10] w-full shrink-0 rounded-none md:aspect-auto md:w-64 lg:w-72" />
            <div className="flex flex-1 flex-col gap-4 p-6 sm:p-7">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-7 w-3/5" />
                <Skeleton className="h-4 w-1/3" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }, (_, tile) => (
                  <Skeleton key={tile} className="h-16 rounded-2xl" />
                ))}
              </div>
              <div className="flex items-center gap-3 pt-1">
                <Skeleton className="h-11 w-40 rounded-full" />
                <Skeleton className="h-11 w-32 rounded-full" />
                <Skeleton className="size-11 shrink-0 rounded-full" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
