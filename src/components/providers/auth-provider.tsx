"use client"

import * as React from "react"

import { authClient } from "@/lib/auth-client"
import { nameFromEmail, type User } from "@/lib/auth"
import { toast } from "react-hot-toast"

type SignInInput = {
  email: string
  password: string
}

type SignUpInput = {
  name: string
  email: string
  password: string
  image?: string
}

type AuthContextValue = {
  user: User | null
  ready: boolean
  login: (input: SignInInput) => Promise<User>
  register: (input: SignUpInput) => Promise<User>
  logout: () => Promise<void>
  /** Re-reads the session so a changed avatar/name shows up immediately. */
  refresh: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

/** Better Auth user → the shape the rest of the UI already expects. */
function toUser(value: unknown): User | null {
  if (!value || typeof value !== "object") return null

  const record = value as Record<string, unknown>
  if (typeof record.email !== "string" || record.email.length === 0) return null

  const email = record.email

  return {
    id: typeof record.id === "string" && record.id.length > 0 ? record.id : email,
    name:
      typeof record.name === "string" && record.name.trim().length > 0
        ? record.name
        : nameFromEmail(email),
    email,
    image:
      typeof record.image === "string" && record.image.length > 0
        ? record.image
        : undefined,
  }
}

/** Turns a Better Auth error into a message the form can show. */
export function authErrorMessage(error: unknown, fallback: string) {
  const record =
    error && typeof error === "object"
      ? (error as Record<string, unknown>)
      : null
  const code = typeof record?.code === "string" ? record.code : ""

  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "That email and password do not match. Please try again."
    case "USER_ALREADY_EXISTS":
      return "An account with this email already exists. Try signing in instead."
    case "PASSWORD_TOO_SHORT":
      return "Your password must be at least 8 characters long."
    case "PASSWORD_TOO_LONG":
      return "That password is too long. Use 128 characters or fewer."
    case "INVALID_EMAIL":
      return "Please enter a valid email address."
    default:
      break
  }

  if (typeof record?.message === "string" && record.message.trim()) {
    return record.message
  }

  return fallback
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending, refetch } = authClient.useSession()

  const user = React.useMemo(() => toUser(data?.user), [data?.user])
  // `isPending` is true while the session request is in flight, which is the
  // same "not ready yet" moment the UI already gated on before.
  const ready = !isPending

  const login = React.useCallback(
    async (input: SignInInput) => {
      const { data: result, error } = await authClient.signIn.email({
        email: input.email.trim(),
        password: input.password,
      })

      if (error) {
        throw new Error(authErrorMessage(error, "Could not sign you in."))
      }

      await refetch()

      const next = toUser(result?.user)
      if (!next) throw new Error("Signed in, but the session could not be read.")

      return next
    },
    [refetch]
  )

  const register = React.useCallback(
    async (input: SignUpInput) => {
      const { data: result, error } = await authClient.signUp.email({
        name: input.name.trim(),
        email: input.email.trim(),
        password: input.password,
        image: input.image,
      })

      if (error) {
        throw new Error(
          authErrorMessage(error, "Could not create your account.")
        )
      }

      await refetch()

      const next = toUser(result?.user)
      if (!next) {
        throw new Error("Account created, but the session could not be read.")
      }

      return next
    },
    [refetch]
  )

  const logout = React.useCallback(async () => {
    try {
      const { error } = await authClient.signOut()

      if (error) {
        throw new Error(authErrorMessage(error, "Could not sign out."))
      }

      toast.success("Signed out. See you soon.", { id: "logout" })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't sign out.",
        { id: "logout" }
      )
    }

    await refetch()
  }, [refetch])

  const refresh = React.useCallback(async () => {
    await refetch()
  }, [refetch])

  const value = React.useMemo(
    () => ({ user, ready, login, register, logout, refresh }),
    [user, ready, login, register, logout, refresh]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider")
  }

  return context
}
