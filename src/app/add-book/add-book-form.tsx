"use client"

import * as React from "react"

import { PageShell } from "@/components/layout/page-shell"
import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { createBook } from "@/lib/api"
import { toast } from "react-hot-toast"

const categories = ["Fiction", "Science", "History", "Kids", "Others"]

export function AddBookForm() {
  const { user } = useAuth()
  const [formKey, setFormKey] = React.useState(0)
  const [pending, setPending] = React.useState(false)

  async function handleAddBook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const formData = new FormData(event.currentTarget)
    const title = String(formData.get("title") ?? "").trim()
    const author = String(formData.get("author") ?? "").trim()
    const image = formData.get("image")

    if (!title || !author) {
      toast.error("Title and author are required.", { id: "book-add" })
      return
    }

    if (!(image instanceof File) || image.size === 0) {
      toast.error("Please choose a book image.", { id: "book-add" })
      return
    }

    setPending(true)

    try {
      await createBook(formData)

      toast.success("Book added to the shelf.", { id: "book-add" })
      setFormKey((key) => key + 1)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't add the book.",
        { id: "book-add" }
      )
    } finally {
      setPending(false)
    }
  }
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-2xl">
        <header className="mb-8 text-center">
          <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Add a Book
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Put a book from your shelf into the library.
          </p>
        </header>

        <form key={formKey} onSubmit={handleAddBook} className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="title">Book Title</FieldLabel>
              <Input
                id="title"
                name="title"
                placeholder="The Great Gatsby"
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="author">Author Name</FieldLabel>
              <Input
                id="author"
                name="author"
                placeholder="F. Scott Fitzgerald"
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="category">Category</FieldLabel>
              <Select name="category" defaultValue="Fiction">
                <SelectTrigger id="category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="copies">Total Copies</FieldLabel>
              <Input
                id="copies"
                name="copies"
                type="number"
                min={1}
                defaultValue={1}
                required
              />
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="image">Book Image</FieldLabel>
            <Input id="image" name="image" type="file" accept="image/*" required/>
          </Field>

          <Field>
            <FieldLabel htmlFor="description">Short Description</FieldLabel>
            <Textarea
              id="description"
              name="description"
              rows={3}
              placeholder="What is this book about?"
              className="min-h-20"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="userName">User Name</FieldLabel>
              <Input
                id="userName"
                name="userName"
                value={user?.name ?? ""}
                readOnly
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="userEmail">User Email</FieldLabel>
              <Input
                id="userEmail"
                name="userEmail"
                type="email"
                value={user?.email ?? ""}
                readOnly
              />
            </Field>
          </div>
           
          <Button
            type="submit"
            disabled={pending}
            className="w-full bg-[#a9c7a4] text-[#12200f] hover:bg-[#b9d4b5] focus-visible:ring-[#a9c7a4]/40"
            >
            {pending ? <Spinner /> : null}
            {pending ? "Adding…" : "Add Book"}
          </Button>
            
        </form>
      </div>
    </PageShell>
  )
}
