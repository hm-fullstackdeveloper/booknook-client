import type { LucideIcon } from "lucide-react"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function CategoryCard({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <Card className="group h-full gap-0 rounded-2xl bg-card py-6 ring-1 ring-border transition-[background-color,box-shadow,transform] duration-300 motion-safe:hover:-translate-y-1 hover:bg-muted/40 hover:shadow-[0_22px_48px_-32px_rgba(79,157,71,0.45)] hover:ring-[#4f9d47]/35">
      <CardHeader className="gap-5 px-6">
        <span className="flex size-11 items-center justify-center rounded-xl bg-[#4f9d47]/10 text-[#35702f] ring-1 ring-[#4f9d47]/30 ring-inset transition-colors duration-300 group-hover:bg-[#4f9d47] group-hover:text-white">
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-1.5">
          <CardTitle className="text-base font-semibold text-foreground">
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
