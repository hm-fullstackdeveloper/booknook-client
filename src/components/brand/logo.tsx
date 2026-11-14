import * as React from "react"
import Link from "next/link"
import { BookOpen } from "lucide-react"

import { cn } from "@/lib/utils"

export function Logo({
  className,
  onClick,
}: {
  className?: string
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="BookNook home"
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <BookOpen className="size-4" strokeWidth={2.25} />
      </span>
      <span className="font-heading text-lg font-semibold tracking-tight">
        BookNook
      </span>
    </Link>
  )
}
