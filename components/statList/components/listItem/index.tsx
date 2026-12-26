import { JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import { ListItemProps } from './types'

function ListItem({ label, value, icon, iconBg }: ListItemProps): JSX.Element {
  return (
    <div className="flex items-center gap-3">
      {icon && (
        <div
          aria-hidden="true"
          className={twMerge(
            'grid h-11 w-11 shrink-0 place-items-center rounded-full bg-default-100 text-ink',
            iconBg
          )}
        >
          {icon}
        </div>
      )}
      <div className="flex min-w-0 flex-col">
        <dd className="m-0 text-[28px] font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground">
          {value}
        </dd>
        <dt className="text-sm leading-[1.2] text-default-600">{label}</dt>
      </div>
    </div>
  )
}

export default ListItem
