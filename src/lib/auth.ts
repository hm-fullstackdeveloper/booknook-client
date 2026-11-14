export type User = {
  id: string
  name: string
  email: string
  image?: string
}

export function nameFromEmail(email: string) {
  const local = email.split("@")[0]?.trim() ?? ""
  const cleaned = local.replace(/[._-]+/g, " ").trim()

  if (!cleaned) return "BookNook Reader"

  return cleaned.replace(/\b\w/g, (character) => character.toUpperCase())
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) return "BN"

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}
