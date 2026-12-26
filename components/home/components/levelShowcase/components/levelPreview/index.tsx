import { type JSX } from 'react'
import { twMerge } from 'tailwind-merge'

import { getWordColor } from '@components/wordSearchBoard/constants'

import type { LevelPreviewProps } from './types'

const GRID_SIZE = 5
const CELL = 36
const OFFSET = 28
const LINE_WIDTH = 29

const toCoordinate = (value: number): number => OFFSET + value * CELL

/** Static 5×5 illustration of the directions a level allows. */
export default function LevelPreview({
  words,
  className,
  showFrame = true,
}: LevelPreviewProps): JSX.Element {
  const letters = new Map<
    string,
    { col: number; row: number; letter: string }
  >()

  words.forEach(({ word, col, row, stepCol, stepRow }) =>
    word.split('').forEach((letter, i) => {
      const point = { col: col + stepCol * i, row: row + stepRow * i, letter }

      letters.set(`${point.col},${point.row}`, point)
    })
  )

  const emptyCells = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
    col: i % GRID_SIZE,
    row: Math.floor(i / GRID_SIZE),
  })).filter(({ col, row }) => !letters.has(`${col},${row}`))

  return (
    <svg
      aria-hidden="true"
      className={twMerge('block w-full max-w-[210px]', className)}
      viewBox="0 0 200 200"
    >
      {showFrame && (
        <rect
          className="fill-content1 stroke-default-200"
          height={198}
          rx={18}
          strokeWidth={2}
          width={198}
          x={1}
          y={1}
        />
      )}
      <g className="mix-blend-multiply dark:mix-blend-normal">
        {words.map(({ word, col, row, stepCol, stepRow }, i) => {
          const last = word.length - 1

          return (
            <line
              key={word}
              className={getWordColor(i).stroke}
              strokeLinecap="round"
              strokeWidth={LINE_WIDTH}
              x1={toCoordinate(col)}
              x2={toCoordinate(col + stepCol * last)}
              y1={toCoordinate(row)}
              y2={toCoordinate(row + stepRow * last)}
            />
          )
        })}
      </g>
      {Array.from(letters.values()).map(({ col, row, letter }) => (
        <text
          key={`${col},${row}`}
          className="fill-foreground font-bold"
          dominantBaseline="central"
          fontSize={20}
          textAnchor="middle"
          x={toCoordinate(col)}
          y={toCoordinate(row)}
        >
          {letter}
        </text>
      ))}
      {emptyCells.map(({ col, row }) => (
        <circle
          key={`${col},${row}`}
          className="fill-default-300"
          cx={toCoordinate(col)}
          cy={toCoordinate(row)}
          r={3}
        />
      ))}
    </svg>
  )
}
