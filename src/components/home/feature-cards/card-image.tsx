"use client"

import * as React from "react"
import Image from "next/image"
import { BookOpen } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Card image that degrades gracefully when the API points at an image the
 * client does not have (two of the current entries have no local file yet).
 */
export function CardImage({
  src,
  alt,
  sizes,
  className,
}: {
  src: string
  alt: string
  sizes: string
  className?: string
}) {
  const [failed, setFailed] = React.useState(false)
  const isRemote = /^https?:\/\//.test(src)

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/15 via-muted to-secondary"
      >
      
        <BookOpen className="size-10 text-muted-foreground/70" aria-hidden="true" />
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={isRemote}
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  )
}
