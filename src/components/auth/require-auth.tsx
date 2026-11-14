"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import { useAuth } from "@/components/providers/auth-provider"
import { Spinner } from "@/components/ui/spinner"

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  React.useEffect(() => {
    if (!ready || user) return

    router.replace(`/login?next=${encodeURIComponent(pathname)}`)
  }, [ready, user, pathname, router])

  if (!ready || !user) {
    return (
      <div
        className="flex flex-1 items-center justify-center py-24"
        role="status"
        aria-live="polite"
      >
        <Spinner className="size-5 text-muted-foreground" />
        <span className="sr-only">Checking your session</span>
      </div>
    )
  }

  return <>{children}</>
}
