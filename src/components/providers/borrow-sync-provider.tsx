"use client"

import * as React from "react"

type BorrowSyncContextValue = {
  /** Bumped whenever a borrow or return changes a book's availability. */
  version: number
  /** Tells every mounted page that availability may have changed. */
  notifyBorrowChange: () => void
}

const BorrowSyncContext = React.createContext<BorrowSyncContextValue | null>(
  null
)

/**
 * Even though book copies are derived from borrow records, the All Books grid
 * may stay mounted (Activity) while a borrow/return happens on another route.
 * This tiny signal lets those views refresh their server data when they become
 * visible again, instead of showing stale copy counts.
 */
export function BorrowSyncProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [version, setVersion] = React.useState(0)

  const notifyBorrowChange = React.useCallback(() => {
    setVersion((current) => current + 1)
  }, [])

  const value = React.useMemo(
    () => ({ version, notifyBorrowChange }),
    [version, notifyBorrowChange]
  )

  return (
    <BorrowSyncContext.Provider value={value}>
      {children}
    </BorrowSyncContext.Provider>
  )
}

export function useBorrowSync() {
  const context = React.useContext(BorrowSyncContext)

  if (!context) {
    throw new Error("useBorrowSync must be used inside a BorrowSyncProvider")
  }

  return context
}
