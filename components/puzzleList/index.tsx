'use client'

import { type JSX } from 'react'
import { Button } from '@heroui/button'

import EmptyContent from './components/emptyContent'
import PuzzleCard from './components/card'
import { PuzzleListProps } from './types'
import { LoadingCard } from './components/card/loading'

function PuzzleList(props: PuzzleListProps): JSX.Element {
  const {
    puzzles,
    hideOptions = false,
    isLoading = false,
    isFinished = false,
    loaderRef = null,
    onLoadMore,
    skeletonCount = 4,
  } = props

  const showEmpty = !isLoading && isFinished && puzzles.length === 0
  const showEndMessage = !isLoading && isFinished && puzzles.length > 0
  const showLoadMore = !isLoading && !isFinished && Boolean(onLoadMore)

  return (
    <div>
      <ul
        aria-busy={isLoading}
        className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {puzzles?.map((puzzle) => (
          <PuzzleCard key={puzzle._id} {...puzzle} hideOptions={hideOptions} />
        ))}
        {isLoading &&
          Array.from({ length: skeletonCount }).map((_, i) => (
            <LoadingCard key={`skeleton-${i}`} />
          ))}
        {showEmpty && <EmptyContent />}
      </ul>

      <div
        ref={loaderRef}
        className="flex min-h-[92px] flex-col items-center justify-center gap-2.5 pt-5 text-default-600"
      >
        {showEndMessage && (
          <span>
            {puzzles.length === 1
              ? 'Es la única que hay.'
              : 'Ya las viste todas.'}
          </span>
        )}
        {isLoading && puzzles.length > 0 && <span>Cargando más sopas</span>}
        {showLoadMore && (
          <Button
            className="bg-primary-100 font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300"
            radius="md"
            variant="flat"
            onPress={onLoadMore}
          >
            Cargar más
          </Button>
        )}
      </div>
    </div>
  )
}

export default PuzzleList
