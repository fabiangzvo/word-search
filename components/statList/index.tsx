import { JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import ListItem from './components/listItem'
import { StatListProps } from './types'

function StatList({ list, className }: StatListProps): JSX.Element {
  return (
    <dl
      className={twMerge(
        'm-0 grid grid-cols-4 gap-5 max-sm:grid-cols-2',
        className
      )}
    >
      {list.map((item, index) => (
        <ListItem key={index} {...item} />
      ))}
    </dl>
  )
}

export default StatList
