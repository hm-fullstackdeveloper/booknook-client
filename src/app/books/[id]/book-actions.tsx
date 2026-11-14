"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Pencil, Trash2 } from "lucide-react"
import { toast } from "react-hot-toast"

import { useAuth } from "@/components/providers/auth-provider"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { deleteBook, updateBook, type Book } from "@/lib/api"

const categories = ["Fiction", "Science", "History", "Kids", "Others"]

/**
 * Owner-only Edit and Delete actions for the book details page.
 *
 * Edit opens a dialog prefilled with the current book and PATCHes
 * `/books/:id`; Delete asks for confirmation first and then redirects to the
 * catalogue. Both refresh the server-rendered details after success.
 */
export function BookActions({ book }: { book: Book }) {
  const { user } = useAuth()
  const router = useRouter()

  const [editOpen, setEditOpen] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [imagePreview, setImagePreview] = React.useState("")
  const imageInputRef = React.useRef<HTMLInputElement>(null)

  // Release the object URL whenever the dialog closes so nothing leaks.
  React.useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    }
  }, [imagePreview])

  const isOwner =
    Boolean(user?.email) &&
    Boolean(book.userEmail) &&
    user!.email.toLowerCase() === book.userEmail.toLowerCase()

  // Keep the current category selectable even when it is not in the preset list.
  const categoryOptions = categories.includes(book.category)
    ? categories
    : [book.category, ...categories].filter(Boolean)

  if (!isOwner) return null

  function handleDialogOpenChange(open: boolean) {
    setEditOpen(open)

    if (!open) {
      setError("")
      setImagePreview("")
      if (imageInputRef.current) imageInputRef.current.value = ""
    }
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    setImagePreview(file ? URL.createObjectURL(file) : "")
  }

  function clearImage() {
    setImagePreview("")
    if (imageInputRef.current) imageInputRef.current.value = ""
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const formData = new FormData(event.currentTarget)
    const title = String(formData.get("title") ?? "").trim()
    const author = String(formData.get("author") ?? "").trim()
    const copies = Number(formData.get("copies"))

    if (!title || !author) {
      const message = "Title and author are required."
      setError(message)
      toast.error(message, { id: "book-update" })
      return
    }

    if (!Number.isFinite(copies) || copies < 1) {
      const message = "Copies must be at least 1."
      setError(message)
      toast.error(message, { id: "book-update" })
      return
    }

    // An empty file input still adds a zero-byte entry; drop it so the server
    // keeps the existing picture.
    const image = formData.get("image")
    if (!(image instanceof File) || image.size === 0) formData.delete("image")

    setSaving(true)
    setError("")

    try {
      const updated = await updateBook(book._id, formData)

      setEditOpen(false)
      router.refresh()

      toast.success(`“${updated.title}” updated.`, { id: "book-update" })
    } catch (problem) {
      const message =
        problem instanceof Error ? problem.message : "Please try again."

      setError(message)
      toast.error(message, { id: "book-update" })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (deleting) return
    setDeleting(true)

    try {
      await deleteBook(book._id)

      toast.success("Book deleted.", { id: "book-delete" })
      router.push("/books")
    } catch (problem) {
      const message =
        problem instanceof Error ? problem.message : "Please try again."

      toast.error(message, { id: "book-delete" })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="rounded-full"
        onClick={() => setEditOpen(true)}
      >
        <Pencil aria-hidden="true" />
        Edit
      </Button>

      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-full text-muted-foreground hover:text-destructive"
            />
          }
        >
          <Trash2 aria-hidden="true" />
          Delete
        </AlertDialogTrigger>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2 aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete this book?</AlertDialogTitle>
            <AlertDialogDescription>
              “{book.title}” will be removed from the catalogue. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? <Spinner /> : null}
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={editOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent>
          <form onSubmit={handleSave} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Edit book</DialogTitle>
              <DialogDescription>
                Update the details below. Leave the picture empty to keep the
                current one.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="edit-title">Book Title</FieldLabel>
                <Input
                  id="edit-title"
                  name="title"
                  defaultValue={book.title}
                  maxLength={120}
                  required
                  disabled={saving}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-author">Author Name</FieldLabel>
                <Input
                  id="edit-author"
                  name="author"
                  defaultValue={book.author}
                  maxLength={80}
                  required
                  disabled={saving}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-category">Category</FieldLabel>
                <Select
                  name="category"
                  defaultValue={book.category || "Others"}
                  disabled={saving}
                >
                  <SelectTrigger id="edit-category" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-copies">Total Copies</FieldLabel>
                <Input
                  id="edit-copies"
                  name="copies"
                  type="number"
                  min={1}
                  max={9999}
                  defaultValue={book.copies}
                  required
                  disabled={saving}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="edit-image">
                Book Image{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <div className="flex items-center gap-3">
                <Image
                  src={imagePreview || book.image}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized
                  className="size-14 shrink-0 rounded-xl border border-border object-cover"
                />
                <div className="grid min-w-0 flex-1 gap-2">
                  <input
                    ref={imageInputRef}
                    id="edit-image"
                    name="image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={saving}
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={saving}
                      onClick={() => imageInputRef.current?.click()}
                    >
                      {imagePreview ? "Change image" : "Choose image"}
                    </Button>
                    {imagePreview ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={saving}
                        onClick={clearImage}
                      >
                        Remove
                      </Button>
                    ) : null}
                  </div>
                  <p className="truncate text-xs leading-5 text-muted-foreground">
                    {imagePreview
                      ? "New picture ready to upload"
                      : "Leave empty to keep the current picture"}
                  </p>
                </div>
              </div>
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-description">Short Description</FieldLabel>
              <Textarea
                id="edit-description"
                name="description"
                rows={3}
                defaultValue={book.description}
                maxLength={600}
                className="min-h-20"
                disabled={saving}
              />
            </Field>

            {error ? (
              <p className="text-xs leading-5 text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner /> : null}
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
