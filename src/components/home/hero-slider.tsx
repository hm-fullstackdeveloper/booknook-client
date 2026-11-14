"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
  useCarousel,
} from "@/components/ui/carousel"
import { cn } from "@/lib/utils"

const AUTOPLAY_DELAY = 6000

const slides = [
  {
    image: "/images/hero-library.jpg",
    alt: "Floor-to-ceiling shelves filled with books in a warm, dimly lit library",
    eyebrow: "A shared shelf for curious readers",
    title: "Your next favourite book is already on a shelf nearby.",
    description:
      "BookNook helps you discover, share and borrow books with the readers around you.",
  },
  {
    image: "/images/hero-reading.jpg",
    alt: "A quiet library aisle lined with bookshelves and hanging light bulbs",
    eyebrow: "Borrow in a few taps",
    title: "Borrow the books you love, from readers just around the corner.",
    description:
      "Request a title, keep track of your loans and return it when you are done — all in one place.",
  },
  {
    image: "/images/hero-bookshelf.jpg",
    alt: "A stack of well-read books resting on a bright table",
    eyebrow: "Build your own shelf",
    title: "Share your shelf and keep good stories moving.",
    description:
      "Add the books you own, lend them to neighbours and discover what they are reading.",
  },
]

export function HeroSlider() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)

  React.useEffect(() => {
    if (!api) return

    const onSelect = () => setActiveIndex(api.selectedScrollSnap())

    // Embla needs one explicit sync after it becomes ready.
    onSelect()
    api.on("select", onSelect)
    api.on("reInit", onSelect)

    return () => {
      api.off("select", onSelect)
      api.off("reInit", onSelect)
    }
  }, [api])

  React.useEffect(() => {
    if (!api || paused) return

    const timer = window.setInterval(() => {
      api.scrollNext()
    }, AUTOPLAY_DELAY)

    return () => window.clearInterval(timer)
  }, [api, paused])

  return (
    <section
      aria-label="Featured library highlights"
      className="relative h-[72vh] max-h-[720px] min-h-[560px] w-full overflow-hidden border-b bg-neutral-950"
    >
      <Carousel
        setApi={setApi}
        opts={{ loop: true, align: "start" }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setPaused(false)
          }
        }}
        className="h-full w-full cursor-grab active:cursor-grabbing [&_[data-slot=carousel-content]]:h-full"
      >
        <h1 className="sr-only">
          BookNook — discover, share and borrow books with readers nearby
        </h1>

        <CarouselContent className="ml-0 h-full">
          {slides.map((slide, index) => (
            <CarouselItem
              key={slide.image}
              className="relative h-full basis-full pl-0"
              aria-label={`${index + 1} of ${slides.length}`}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/30" />
              <div className="absolute inset-0 bg-black/20" />

              <div className="relative flex h-full items-center">
                <div className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
                  <div className="max-w-2xl">
                    <Badge
                      variant="outline"
                      className="h-auto gap-2 border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur-sm [&>svg]:size-3.5!"
                    >
                      <BookOpen aria-hidden="true" />
                      {slide.eyebrow}
                    </Badge>
                    <h2 className="mt-5 font-heading text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl lg:text-5xl xl:text-6xl">
                      {slide.title}
                    </h2>
                    <p className="mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
                      {slide.description}
                    </p>
                    <Link
                      href="/books"
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "mt-8 h-11 gap-2 bg-white px-5 text-neutral-900 hover:bg-white/90 focus-visible:border-white focus-visible:ring-white/40"
                      )}
                    >
                      Browse Books
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <HeroControls activeIndex={activeIndex} />
      </Carousel>
    </section>
  )
}

function HeroControls({ activeIndex }: { activeIndex: number }) {
  const { api } = useCarousel()

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 sm:bottom-8">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto flex items-center gap-2">
          {slides.map((slide, index) => (
            <Button
              key={slide.image}
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => api?.scrollTo(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={activeIndex === index}
              className={cn(
                "h-2.5 w-2.5 rounded-full bg-white/40 p-0 transition-all duration-300 hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-white/70",
                activeIndex === index && "w-8 bg-white hover:bg-white"
              )}
            />
          ))}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => api?.scrollPrev()}
            aria-label="Previous slide"
            className="size-10 rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => api?.scrollNext()}
            aria-label="Next slide"
            className="size-10 rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  )
}
