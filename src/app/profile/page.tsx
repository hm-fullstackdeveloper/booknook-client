import type { Metadata } from "next"

import { RequireAuth } from "@/components/auth/require-auth"
import { PageShell } from "@/components/layout/page-shell"
import { ProfileView } from "./profile-view"

export const metadata: Metadata = {
  title: "My Profile",
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <PageShell>
        <ProfileView />
      </PageShell>
    </RequireAuth>
  )
}
