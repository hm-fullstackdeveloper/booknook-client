"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { CircleAlert, LogIn, UserPlus, UserRound } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import {
  SocialLoginButtons,
  type SocialProvider,
} from "@/components/auth/social-login-buttons"
import {
  authErrorMessage,
  useAuth,
} from "@/components/providers/auth-provider"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "react-hot-toast"
import { authClient, avatarFileError, uploadAvatar, AVATAR_ACCEPT } from "@/lib/auth-client"

type AuthMode = "login" | "register"

const copy = {
  login: {
    title: "Welcome back",
    description: "Sign in to add books, manage your shelf and track your borrows.",
    submit: "Sign in",
    icon: LogIn,
    switchText: "New to BookNook?",
    switchLabel: "Create an account",
    switchHref: "/register",
  },
  register: {
    title: "Join BookNook",
    description: "Create an account to share your books and borrow from other readers.",
    submit: "Create account",
    icon: UserPlus,
    switchText: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/login",
  },
} as const

const providerName: Record<SocialProvider, string> = {
  google: "Google",
  github: "GitHub",
}

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/"

  return value
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const { user, ready, login, register, refresh } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = safeNextPath(searchParams.get("next"))
  const text = copy[mode]
  const Icon = text.icon

  const [pending, setPending] = React.useState(false)
  const [socialPending, setSocialPending] = React.useState<SocialProvider | null>(
    null
  )
  const [avatar, setAvatar] = React.useState<{
    file: File
    preview: string
  } | null>(null)
  const [avatarError, setAvatarError] = React.useState("")
  const avatarInputRef = React.useRef<HTMLInputElement>(null)
  const [error, setError] = React.useState("")

  // Object URLs are only alive while their preview is on screen.
  React.useEffect(() => {
    if (!avatar) return

    return () => URL.revokeObjectURL(avatar.preview)
  }, [avatar])

  React.useEffect(() => {
    if (ready && user) router.replace(next)
  }, [ready, user, next, router])

  function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null

    // Reset the native input so picking the same file again still fires a
    // change event; the filename is shown from state instead.
    event.target.value = ""

    if (!file) {
      clearAvatar()
      return
    }

    const problem = avatarFileError(file)

    if (problem) {
      setAvatarError(problem)
      setAvatar(null)
      return
    }

    setAvatarError("")
    setAvatar({ file, preview: URL.createObjectURL(file) })
  }

  function clearAvatar() {
    setAvatar(null)
    setAvatarError("")
    if (avatarInputRef.current) avatarInputRef.current.value = ""
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get("email") ?? "").trim()
    const password = String(data.get("password") ?? "")

    if (!email || !password) return

    if (mode === "register") {
      const confirmation = String(data.get("confirmPassword") ?? "")

      if (confirmation !== password) {
        setError("Those passwords do not match. Please retype them.")
        form.querySelector<HTMLInputElement>("#confirmPassword")?.focus()
        return
      }
    }

    setPending(true)
    setError("")

    try {
      if (mode === "register") {
        await register({
          name: String(data.get("name") ?? ""),
          email,
          password,
        })

        // The picture needs an account first: `/api/avatar` is session-guarded,
        // so it is uploaded after sign-up and saved with `updateUser`.
        if (avatar) {
          try {
            const image = await uploadAvatar(avatar.file)
            const { error: imageError } = await authClient.updateUser({ image })

            if (imageError) {
              throw new Error(
                authErrorMessage(imageError, "Could not save the picture.")
              )
            }

            await refresh()
          } catch (pictureProblem) {
            toast(
              pictureProblem instanceof Error
                ? pictureProblem.message
                : "You can add the picture later from your profile.",
              { id: "avatar", icon: "⚠️" }
            )
          }
        }

        toast.success("Welcome to BookNook — your shelf is ready.", {
          id: "register",
        })
      } else {
        await login({ email, password })

        toast.success("Welcome back to BookNook.", { id: "login" })
      }

      router.replace(next)
    } catch (problem) {
      const message =
        problem instanceof Error
          ? problem.message
          : "Something went wrong. Please try again."

      setError(message)
      toast.error(message, { id: mode === "register" ? "register" : "login" })
    } finally {
      setPending(false)
    }
  }

  async function handleSocial(provider: SocialProvider) {
    if (socialPending) return

    setError("")
    setSocialPending(provider)

    try {
      const { error: socialError } = await authClient.signIn.social({
        provider,
        callbackURL: next,
        // Provider errors come back to the page the reader started on.
        errorCallbackURL: `${mode === "login" ? "/login" : "/register"}?next=${encodeURIComponent(next)}`,
      })

      if (socialError) {
        setError(
          authErrorMessage(
            socialError,
            `Could not continue with ${providerName[provider]}. Please try again.`
          )
        )
        setSocialPending(null)
      }

      // On success Better Auth redirects the browser to the provider, so the
      // spinner intentionally stays on until the page unloads.
    } catch (problem) {
      setError(
        problem instanceof Error
          ? problem.message
          : "Something went wrong. Please try again."
      )
      setSocialPending(null)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <Logo />
        <div className="space-y-1.5">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {text.title}
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            {text.description}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{mode === "login" ? "Sign in" : "Your details"}</CardTitle>
          <CardDescription>
            {mode === "login"
              ? "Enter your email and password to continue."
              : "Tell us a little about yourself."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" ? (
              <div className="grid gap-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  placeholder="Amina Rahman"
                  required
                  disabled={pending}
                />
              </div>
            ) : null}

            {mode === "register" ? (
              <div className="grid gap-2">
                <Label htmlFor="avatar">
                  Profile picture{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>

                <div className="flex items-center gap-3">
                  <Avatar size="lg" className="size-12">
                    {avatar ? <AvatarImage src={avatar.preview} alt="" /> : null}
                    <AvatarFallback>
                      <UserRound className="size-5" aria-hidden="true" />
                    </AvatarFallback>
                  </Avatar>

                  <div className="grid min-w-0 flex-1 gap-2">
                    <input
                      ref={avatarInputRef}
                      id="avatar"
                      name="avatar"
                      type="file"
                      accept={AVATAR_ACCEPT}
                      disabled={pending}
                      onChange={handleAvatarChange}
                      className="sr-only"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={pending}
                        onClick={() => avatarInputRef.current?.click()}
                      >
                        {avatar ? "Change picture" : "Choose picture"}
                      </Button>
                      {avatar ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={pending}
                          onClick={clearAvatar}
                        >
                          Remove
                        </Button>
                      ) : null}
                    </div>
                    <p className="truncate text-xs leading-5 text-muted-foreground">
                      {avatar
                        ? avatar.file.name
                        : "JPG, PNG or WEBP · up to 4 MB"}
                    </p>
                  </div>
                </div>

                {avatarError ? (
                  <p className="text-xs leading-5 text-destructive" role="alert">
                    {avatarError}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                disabled={pending}
                aria-invalid={error ? true : undefined}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                placeholder="••••••••"
                required
                minLength={mode === "register" ? 8 : undefined}
                disabled={pending}
                aria-invalid={error ? true : undefined}
              />
              {mode === "register" ? (
                <p className="text-xs leading-5 text-muted-foreground">
                  Use at least 8 characters.
                </p>
              ) : null}
            </div>

            {mode === "register" ? (
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  required
                  minLength={8}
                  disabled={pending}
                  aria-invalid={error ? true : undefined}
                />
              </div>
            ) : null}

            {error ? (
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>
                  {mode === "login" ? "Could not sign you in" : "Could not create your account"}
                </AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? <Spinner /> : <Icon />}
              {pending
                ? mode === "login"
                  ? "Signing in…"
                  : "Creating account…"
                : text.submit}
            </Button>
          </form>

          <SocialLoginButtons
            pending={socialPending}
            disabled={pending}
            onSelect={handleSocial}
          />
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            {text.switchText}{" "}
            <Link
              href={text.switchHref}
              className="font-medium text-foreground underline underline-offset-4 hover:no-underline"
            >
              {text.switchLabel}
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
