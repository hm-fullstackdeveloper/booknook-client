"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Camera, LogOut, Pencil, Trash2 } from "lucide-react"

import { PageHeader } from "@/components/layout/page-shell"
import { authErrorMessage, useAuth } from "@/components/providers/auth-provider"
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "react-hot-toast"
import { getInitials } from "@/lib/auth"
import { authClient, AVATAR_ACCEPT, avatarFileError, uploadAvatar } from "@/lib/auth-client"

const NAME_MAX = 60

export function ProfileView() {
  const { user, logout, refresh } = useAuth()
  const router = useRouter()
  const fileRef = React.useRef<HTMLInputElement>(null)

  const [uploading, setUploading] = React.useState(false)
  const [removing, setRemoving] = React.useState(false)
  const [pictureError, setPictureError] = React.useState("")

  const [editOpen, setEditOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [nameError, setNameError] = React.useState("")
  const [savingName, setSavingName] = React.useState(false)

  if (!user) return null

  async function handleLogout() {
    await logout()
    router.push("/")
  }

  function handleEditOpen(open: boolean) {
    setEditOpen(open)
    setNameError("")

    if (open) setName(user?.name ?? "")
  }

  async function handlePicture(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    // Reset first so picking the same file again still fires a change event.
    event.target.value = ""

    if (!file) return

    // Type and size are checked before the request, so mistakes are instant.
    const problem = avatarFileError(file)

    if (problem) {
      setPictureError(problem)
      return
    }

    setPictureError("")
    setUploading(true)

    try {
      const image = await uploadAvatar(file)
      const { error } = await authClient.updateUser({ image })

      if (error) {
        throw new Error(authErrorMessage(error, "Could not save the picture."))
      }

      await refresh()

      toast.success("Profile picture updated.", { id: "avatar" })
    } catch (problem) {
      const message =
        problem instanceof Error ? problem.message : "Please try again."

      setPictureError(message)
      toast.error(message, { id: "avatar" })
    } finally {
      setUploading(false)
    }
  }

  async function handleRemovePicture() {
    setRemoving(true)
    setPictureError("")

    try {
      const { error } = await authClient.updateUser({ image: null })

      if (error) {
        throw new Error(authErrorMessage(error, "Could not remove the picture."))
      }

      await refresh()

      toast.success("Profile picture removed.", { id: "avatar" })
    } catch (problem) {
      const message =
        problem instanceof Error ? problem.message : "Please try again."

      setPictureError(message)
      toast.error(message, { id: "avatar" })
    } finally {
      setRemoving(false)
    }
  }

  async function handleSaveName(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingName) return

    const next = name.trim()

    if (next.length < 2) {
      setNameError("Please enter at least 2 characters.")
      toast.error("Name must be at least 2 characters.", { id: "profile-name" })
      return
    }

    if (next === user?.name) {
      setEditOpen(false)
      return
    }

    setSavingName(true)
    setNameError("")

    try {
      const { error } = await authClient.updateUser({ name: next })

      if (error) {
        throw new Error(authErrorMessage(error, "Could not update your name."))
      }

      await refresh()
      setEditOpen(false)

      toast.success("Profile name updated.", { id: "profile-name" })
    } catch (problem) {
      const message =
        problem instanceof Error ? problem.message : "Please try again."

      setNameError(message)
      toast.error(message, { id: "profile-name" })
    } finally {
      setSavingName(false)
    }
  }

  const busy = uploading || removing

  return (
    <>
      <PageHeader
        title="My Profile"
        description="Your BookNook account details."
      />

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>
            Your details and profile picture are stored securely with your
            BookNook account.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <Avatar className="size-20 shrink-0 sm:size-24">
              {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
              <AvatarFallback className="text-xl font-semibold">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="truncate font-heading text-lg font-semibold">
                {user.name}
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {user.email}
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => handleEditOpen(true)}
            >
              <Pencil />
              Edit profile
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            <input
              ref={fileRef}
              type="file"
              accept={AVATAR_ACCEPT}
              className="sr-only"
              onChange={handlePicture}
            />

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? <Spinner /> : <Camera />}
                {uploading
                  ? "Uploading…"
                  : user.image
                    ? "Change picture"
                    : "Add picture"}
              </Button>

              {user.image ? (
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-destructive"
                        disabled={busy}
                      />
                    }
                  >
                    <Trash2 />
                    Remove
                  </AlertDialogTrigger>

                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogMedia>
                        <Trash2 aria-hidden="true" />
                      </AlertDialogMedia>
                      <AlertDialogTitle>
                        Remove your profile picture?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Your initials will be shown instead. You can add a new
                        picture at any time.
                      </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        disabled={removing}
                        onClick={handleRemovePicture}
                      >
                        {removing ? <Spinner /> : null}
                        Remove
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ) : null}
            </div>

            <p className="text-xs leading-5 text-muted-foreground">
              JPG, PNG or WEBP · up to 4 MB
            </p>

            {pictureError ? (
              <p className="text-xs leading-5 text-destructive" role="alert">
                {pictureError}
              </p>
            ) : null}
          </div>

          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div className="space-y-1">
              <dt className="text-muted-foreground">Full name</dt>
              <dd className="font-medium">{user.name}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium break-all">{user.email}</dd>
            </div>
          </dl>
        </CardContent>

        <CardFooter>
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut />
            Logout
          </Button>
        </CardFooter>
      </Card>

      <Dialog open={editOpen} onOpenChange={handleEditOpen}>
        <DialogContent>
          <form onSubmit={handleSaveName} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>
                Update the name shown on your shelf, borrows and shared books.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                name="name"
                value={name}
                autoComplete="name"
                maxLength={NAME_MAX}
                disabled={savingName}
                aria-invalid={nameError ? true : undefined}
                onChange={(event) => {
                  setName(event.target.value)
                  if (nameError) setNameError("")
                }}
              />
              {nameError ? (
                <p className="text-xs leading-5 text-destructive" role="alert">
                  {nameError}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={savingName}
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingName}>
                {savingName ? <Spinner /> : null}
                {savingName ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
