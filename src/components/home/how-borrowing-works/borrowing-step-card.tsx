import type { LucideIcon } from "lucide-react"

import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function BorrowingStepCard({
  step,
  icon: Icon,
  title,
  description,
}: {
  step: number
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <Card className="group h-full gap-0 rounded-2xl bg-card py-6 ring-1 ring-border transition-[background-color,box-shadow,transform] duration-300 motion-safe:hover:-translate-y-1 hover:bg-muted/40 hover:shadow-[0_22px_48px_-30px_rgba(79,157,71,0.45)] hover:ring-[#4f9d47]/35 sm:py-7">
      <CardHeader className="gap-4 px-6 sm:px-7">
        <CardAction>
          <span className="font-mono text-xs font-medium tracking-[0.22em] text-muted-foreground/70 transition-colors duration-300 group-hover:text-[#3f7f3c]">
            {String(step).padStart(2, "0")}
          </span>
        </CardAction>

        <span className="flex size-12 items-center justify-center rounded-xl bg-[#4f9d47]/10 text-[#35702f] ring-1 ring-[#4f9d47]/30 ring-inset transition-colors duration-300 group-hover:bg-[#4f9d47] group-hover:text-white">
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-2">
          <CardTitle className="text-lg font-semibold text-foreground">
            {title}
          </CardTitle>
          <CardDescription className="text-sm leading-6 text-muted-foreground">
            {description}
          </CardDescription>
        </div>
      </CardHeader>
    </Card>
  )
}
