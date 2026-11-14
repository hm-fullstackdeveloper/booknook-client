import Link from "next/link"
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import { CopyrightYear } from "@/components/layout/copyright-year"
import { Separator } from "@/components/ui/separator"

const exploreLinks = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All Books" },
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Create account" },
]

const socialLinks = [
  { href: "https://facebook.com", label: "Facebook" },
  { href: "https://instagram.com", label: "Instagram" },
  { href: "https://x.com", label: "X" },
  { href: "https://github.com", label: "GitHub" },
]

const contactLinks = [
  { type: "email", href: "mailto:hello@booknook.app", label: "hello@booknook.app" },
  { type: "phone", href: "tel:+8801700000000", label: "+880 1700-000000" },
  { type: "address", href: undefined, label: "Dhanmondi, Dhaka 1209, Bangladesh" },
] as const

function ContactIcon({ type }: { type: (typeof contactLinks)[number]["type"] }) {
  if (type === "email") return <Mail />
  if (type === "phone") return <Phone />
  return <MapPin />
}

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <Logo />
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              A shared shelf for curious readers. Discover new titles, lend the
              books you love and keep track of everything you borrow.
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {social.label}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Explore" className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-foreground">Explore</h2>
            {exploreLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="w-fit text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-foreground">Contact</h2>
            <address className="flex flex-col gap-3 not-italic">
              {contactLinks.map((item) => {
                const content = (
                  <>
                    <ContactIcon type={item.type} />
                    <span>{item.label}</span>
                  </>
                )
                const className =
                  "flex items-start gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0"

                return item.href ? (
                  <a key={item.label} href={item.href} className={className}>
                    {content}
                  </a>
                ) : (
                  <span key={item.label} className={className}>
                    {content}
                  </span>
                )
              })}
            </address>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
          <p>© <CopyrightYear />BookNook. All rights reserved.</p>
          <p>Made for readers, by readers.</p>
        </div>
      </div>
    </footer>
  )
}
