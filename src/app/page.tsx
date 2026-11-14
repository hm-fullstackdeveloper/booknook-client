import { Suspense } from "react"

import {
  FeatureCards,
  FeatureCardsSkeleton,
} from "@/components/home/feature-cards"
import { HeroSlider } from "@/components/home/hero-slider"
import { HowBorrowingWorks } from "@/components/home/how-borrowing-works/how-borrowing-works"
import { TopCategories } from "@/components/home/top-categories/top-categories"

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <Suspense fallback={<FeatureCardsSkeleton />}>
        <FeatureCards />
      </Suspense>
      <HowBorrowingWorks />
      <TopCategories />
    </>
  )
}
