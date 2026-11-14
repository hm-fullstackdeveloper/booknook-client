"use client"

import * as React from "react"

const subscribe = () => () => {}

export function CopyrightYear() {
  // The year is a client-only value; Next.js cannot prerender `new Date()`
  // with Cache Components enabled.
  const year = React.useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => null
  )

  return year ? <>{year} </> : null
}
