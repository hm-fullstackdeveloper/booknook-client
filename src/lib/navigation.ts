export type NavLink = {
  href: string
  label: string
  private?: boolean
}

export const navLinks: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All Books" },
  { href: "/add-book", label: "Add Book", private: true },
  { href: "/my-books", label: "My Books", private: true },
  { href: "/my-borrows", label: "My Borrows", private: true },
]

export function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/"

  return pathname === href || pathname.startsWith(`${href}/`)
}
