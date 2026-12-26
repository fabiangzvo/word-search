'use client'

import type { JSX } from 'react'
import { Skeleton } from '@heroui/skeleton'

export function LoadingCard(): JSX.Element {
  return (
    <li
      aria-hidden="true"
      className="flex min-h-[206px] min-w-0 flex-col rounded-[22px] border-2 border-divider bg-content1"
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-[22px]">
        <Skeleton className="h-[26px] w-3/4 rounded-lg" />
        <Skeleton className="h-4 w-1/2 rounded-lg" />
      </div>
      <div className="mx-[18px] flex min-h-[54px] items-center justify-center border-t border-divider py-[13px]">
        <Skeleton className="h-4 w-4/5 rounded-lg" />
      </div>
    </li>
  )
}
