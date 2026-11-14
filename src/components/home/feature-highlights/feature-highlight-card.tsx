import type { LucideIcon } from "lucide-react"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function FeatureHighlightCard({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <Card className="gap-4 [--card-spacing:--spacing(6)]">
      <CardHeader className="gap-4">
        <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1.5">
          <CardTitle role="heading" aria-level={2}>
            {title}
          </CardTitle>
          <CardDescription className="leading-6">{description}</CardDescription>
        </div>
      </CardHeader>
    </Card>
  )
}
