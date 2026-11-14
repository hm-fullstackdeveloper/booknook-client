export type CardTheme = {
  card: string
  selected: string
  badge: string
  button: string
  accent: string
  rule: string
  wave: string
  body: string
}

export const cardThemes: CardTheme[] = [
  {
    card: "shadow-[0_20px_45px_-30px_rgba(18,77,43,0.45)]",
    selected:
      "ring-2 ring-[#4f9d47] shadow-[0_24px_60px_-28px_rgba(18,77,43,0.55)]",
    badge: "bg-[#4f9d47] hover:bg-[#4f9d47]",
    button: "bg-[#124d2b] text-white hover:bg-[#1a5f38]",
    accent: "text-[#2f7a4b]",
    rule: "from-[#7fbf8b]",
    wave: "text-[#f2f9ea]",
    body: "from-[#f2f9ea]",
  },
  {
    card: "shadow-[0_20px_45px_-30px_rgba(91,33,182,0.35)]",
    selected:
      "ring-2 ring-[#8b5cf6] shadow-[0_24px_60px_-28px_rgba(91,33,182,0.5)]",
    badge: "bg-[#8b5cf6] hover:bg-[#8b5cf6]",
    button: "bg-[#5b21b6] text-white hover:bg-[#6d28d9]",
    accent: "text-[#7c3aed]",
    rule: "from-[#c4b5fd]",
    wave: "text-[#f4f0ff]",
    body: "from-[#f4f0ff]",
  },
  {
    card: "shadow-[0_20px_45px_-30px_rgba(124,45,18,0.35)]",
    selected:
      "ring-2 ring-[#ee8a2d] shadow-[0_24px_60px_-28px_rgba(124,45,18,0.5)]",
    badge: "bg-[#ee8a2d] hover:bg-[#ee8a2d]",
    button: "bg-[#7c2d12] text-white hover:bg-[#9a3412]",
    accent: "text-[#c2410c]",
    rule: "from-[#fdba74]",
    wave: "text-[#fdf4e8]",
    body: "from-[#fdf4e8]",
  },
]

export function getCardTheme(index: number) {
  return cardThemes[index % cardThemes.length]
}
