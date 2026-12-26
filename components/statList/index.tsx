import { JSX } from 'react'

import ListItem from './components/listItem'
import { StatListProps } from './types'

function StatList({ list }: StatListProps): JSX.Element {
  return (
    <dl className="m-0 grid grid-cols-4 gap-5 max-sm:grid-cols-2">
      {list.map((item, index) => (
        <ListItem key={index} {...item} />
      ))}
    </dl>
  )
}

export default StatList
