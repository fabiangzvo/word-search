'use client'

import { JSX, useCallback, useMemo } from 'react'

import type { GridPoint } from '@/types/wordGrid'
import WordSearchBoard from '@components/wordSearchBoard'

import { BoardProps } from './types'

/**
 * Adapter between the game's [row, col] cells and the shared SVG board.
 * Without `checkWord` the board is a non-interactive preview.
 */
function Board(props: BoardProps): JSX.Element {
  const {
    grid,
    foundCells,
    colorIndices,
    checkWord,
    className,
    gridClassName,
  } = props

  const found = useMemo(
    () =>
      foundCells
        .filter((cells) => cells?.length > 0)
        .map((cells, index) => ({
          points: cells.map(([row, col]) => ({ row, col })),
          colorIndex: colorIndices?.[index] ?? index,
        })),
    [foundCells, colorIndices]
  )

  const onSubmit = useCallback(
    (points: GridPoint[]) =>
      checkWord?.(points.map(({ row, col }): [number, number] => [row, col])),
    [checkWord]
  )

  return (
    <WordSearchBoard
      boardClassName={gridClassName}
      className={className}
      found={found}
      letters={grid}
      readOnly={!checkWord}
      onSubmit={onSubmit}
    />
  )
}

export default Board
