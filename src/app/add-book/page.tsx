import type { Metadata } from "next"

import { RequireAuth } from "@/components/auth/require-auth"
import { AddBookForm } from "./add-book-form"

export const metadata: Metadata = {
  title: "Add Book",
}

export default function AddBookPage() {
  return (
    <RequireAuth>
      <AddBookForm />
    </RequireAuth>
  )
}
