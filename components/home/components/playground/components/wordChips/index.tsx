import { type JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import { getWordColor } from '@components/wordSearchBoard/constants'

import type { WordChipsProps } from './types'

export default function WordChips(props: WordChipsProps): JSX.Element {
  const { words, foundIndexes } = props

  return (
    <ul
      aria-label="Palabras por encontrar"
      className="mt-[18px] flex flex-wrap justify-center gap-2"
    >
      {words.map((word, index) => {
        const isFound = foundIndexes.includes(index)

        return (
          <li
            key={word}
            className={twMerge(
              'rounded-full border-2 border-default-200 px-[15px] py-1.5 text-lg font-medium transition-colors duration-300',
              isFound &&
                `${getWordColor(index).bg} ${getWordColor(index).border} text-ink line-through decoration-2`
            )}
          >
            {word}
          </li>
        )
      })}
    </ul>
  )
}
