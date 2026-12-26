'use client'

import { JSX } from 'react'
import { Chip, Pagination, Spinner } from '@heroui/react'
import Link from 'next/link'

import EmptyContent from '../emptyContent'
import Actions from '../actions'

import { DifficultEnum, type IPuzzleItem } from '@/types/puzzle'

type PuzzleRow = IPuzzleItem & { questionsCount?: number }

interface TableComponentProps {
  puzzles: PuzzleRow[]
  hasFilters: boolean
  isLoading: boolean
  total: number
  totalPages: number
  page: number
  pageSize: number
  handlePage: (page: number) => void
  refreshData: () => void
}

function TableComponent(props: TableComponentProps): JSX.Element {
  const {
    puzzles,
    hasFilters,
    isLoading,
    total,
    totalPages,
    page,
    pageSize,
    handlePage,
    refreshData,
  } = props

  const start = total > 0 ? (page - 1) * pageSize + 1 : 0
  const end = total > 0 ? start + puzzles.length - 1 : 0

  return (
    <div>
      {isLoading ? (
        <div className="grid min-h-[370px] place-items-center">
          <Spinner color="primary" label="Cargando..." />
        </div>
      ) : (
        <ul className="m-0 min-h-[370px] list-none p-0">
          {puzzles.length > 0 ? (
            puzzles.map((puzzle) => {
              const count = puzzle.questionsCount ?? puzzle.questionCount ?? 0
              const difficultyLabel = DifficultEnum[puzzle.difficult]

              return (
                <li
                  key={puzzle._id}
                  className="grid min-h-[74px] grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3.5 border-b border-divider py-3.5 max-sm:gap-2"
                >
                  <div className="min-w-0">
                    <Link
                      className="block break-words text-base font-bold text-foreground transition-colors hover:text-primary hover:underline"
                      href={`/puzzle/${puzzle._id}/detail`}
                    >
                      {puzzle.title}
                    </Link>
                    <p className="text-[13px] text-default-600">
                      {count} palabras, nivel {difficultyLabel.toLowerCase()}
                    </p>
                  </div>
                  <Chip
                    classNames={{
                      base: puzzle.isPublic
                        ? 'h-7 rounded-[10px] border-0 bg-pastel-mint px-2.5 text-[#0b4a2c]'
                        : 'h-7 rounded-[10px] border-[1.5px] border-divider bg-transparent px-2.5 text-default-600',
                      content: 'px-0 text-[13px] font-semibold',
                    }}
                    size="sm"
                    variant={puzzle.isPublic ? 'flat' : 'bordered'}
                  >
                    {puzzle.isPublic ? 'Pública' : 'Privada'}
                  </Chip>
                  <Actions
                    isPublic={Boolean(puzzle.isPublic)}
                    puzzleId={puzzle._id}
                    refreshData={refreshData}
                    title={puzzle.title}
                  />
                </li>
              )
            })
          ) : (
            <li className="border-b border-divider">
              <EmptyContent hasFilters={hasFilters} />
            </li>
          )}
        </ul>
      )}

      {!isLoading && total > 0 && (
        <div className="mt-[18px] flex min-h-[40px] flex-wrap items-center justify-between gap-3">
          <span
            aria-atomic="true"
            aria-live="polite"
            className="text-[13px] text-default-600"
          >
            {start} a {end} de {total}
          </span>
          <Pagination
            showControls
            classNames={{
              wrapper: 'gap-1.5',
              item: 'h-10 w-10 rounded-medium bg-transparent text-foreground shadow-none data-[hover=true]:bg-primary-100 data-[hover=true]:text-primary-700 dark:data-[hover=true]:bg-primary/20 dark:data-[hover=true]:text-primary-300',
              cursor:
                'h-10 w-10 rounded-medium bg-primary font-bold text-white shadow-none',
              prev: 'h-10 w-10 rounded-medium bg-transparent text-foreground shadow-none data-[hover=true]:bg-primary-100 data-[hover=true]:text-primary-700 dark:data-[hover=true]:bg-primary/20 dark:data-[hover=true]:text-primary-300',
              next: 'h-10 w-10 rounded-medium bg-transparent text-foreground shadow-none data-[hover=true]:bg-primary-100 data-[hover=true]:text-primary-700 dark:data-[hover=true]:bg-primary/20 dark:data-[hover=true]:text-primary-300',
            }}
            color="primary"
            page={page}
            total={Math.max(1, totalPages)}
            onChange={handlePage}
          />
        </div>
      )}
    </div>
  )
}

export default TableComponent
