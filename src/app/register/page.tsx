import { Suspense } from "react"
import type { Metadata } from "next"

import { AuthForm } from "@/components/auth/auth-form"
import { PageShell } from "@/components/layout/page-shell"
import { Spinner } from "@/components/ui/spinner"

export const metadata: Metadata = {
  title: "Create account",
}

export default function RegisterPage() {
  return (
    <PageShell className="items-center justify-center">
      <Suspense
        fallback={<Spinner className="size-6 text-muted-foreground" />}
      >
        <AuthForm mode="register" />
      </Suspense>
    </PageShell>
  )
}
