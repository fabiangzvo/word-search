'use client'

import {
  Fragment,
  JSX,
  useReducer,
  useCallback,
  useMemo,
  useState,
  useEffect,
} from 'react'
import useInfiniteSWR from 'swr/infinite'
import { Button } from '@heroui/button'
import type { SharedSelection } from '@heroui/system'
import { twMerge } from 'tailwind-merge'

import PuzzleList from '@components/puzzleList'
import SearchInput from '@components/searchInput'
import { reducer } from '@utils/reducer'
import { getPaginatePuzzle } from '@lib/queries/puzzle'
import { useIntersection } from '@hooks/intersectionObserver'
import { PaginateResult } from '@utils/paginate'
import type {
  Difficult,
  IPuzzleItem,
  PaginatePuzzleResponse,
} from '@/types/puzzle'

import type { Filters, OrderOption } from './types'
import OrderDropdown from './components/orderDropdown'

const PAGE_SIZE = 8

const LEVEL_OPTIONS: Array<{ label: string; value: Difficult | '' }> = [
  { label: 'Todas', value: '' },
  { label: 'Fácil', value: 'easy' },
  { label: 'Medio', value: 'medium' },
  { label: 'Difícil', value: 'hard' },
]

const ORDER_PARAMS: Record<OrderOption, { orderBy: string; sort: 1 | -1 }> = {
  newest: { orderBy: 'createdAt', sort: -1 },
  oldest: { orderBy: 'createdAt', sort: 1 },
  title: { orderBy: 'title', sort: 1 },
}

interface FilterFetcher extends Filters {
  page: number
}

async function fetcher(
  params: FilterFetcher
): Promise<PaginatePuzzleResponse<IPuzzleItem>> {
  const filters: Partial<IPuzzleItem> = { isPublic: true }

  if (params.title) filters.title = params.title
  if (params.difficult) filters.difficult = params.difficult

  const { orderBy, sort } = ORDER_PARAMS[params.order]

  return getPaginatePuzzle<IPuzzleItem>({
    filters,
    projection: {
      questionCount: { $size: '$questions' },
      title: true,
      difficult: true,
      isPublic: true,
      _id: { $toString: '$_id' },
      categories: {
        $map: {
          input: '$categories',
          as: 'category',
          in: { _id: { $toString: '$$category._id' }, name: '$$category.name' },
        },
      },
      cols: true,
      description: true,
    },
    page: params.page,
    pageSize: PAGE_SIZE,
    orderBy,
    sort,
  })
}

function Explore(): JSX.Element {
  const [searchValue, setSearchValue] = useState('')
  const [state, dispatch] = useReducer(reducer<Filters>, {
    title: '',
    category: '',
    difficult: undefined,
    order: 'newest',
  })

  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmed = searchValue.trim()

      dispatch({ type: 'SET', payload: { key: 'title', value: trimmed } })
    }, 300)

    return () => clearTimeout(timeout)
  }, [searchValue])

  const { data, isLoading, size, setSize, isValidating } = useInfiniteSWR(
    (
      pageIndex: number,
      previousPageData: PaginatePuzzleResponse<IPuzzleItem>
    ) => {
      if (
        previousPageData &&
        (previousPageData.data?.length === 0 ||
          previousPageData.pages <= pageIndex)
      )
        return null

      return { ...state, page: pageIndex + 1 }
    },
    fetcher,
    {
      initialSize: 1,
      persistSize: false,
      revalidateFirstPage: false,
      revalidateAll: false,
    }
  )

  const handleSelectDifficult = useCallback((value: Difficult | '') => {
    dispatch({
      type: 'SET',
      payload: { key: 'difficult', value: value || undefined },
    })
  }, [])

  const handleSelectOrder = useCallback((selection: SharedSelection) => {
    const selected = Array.from(selection)[0] as OrderOption | undefined

    if (!selected) return

    dispatch({ type: 'SET', payload: { key: 'order', value: selected } })
  }, [])

  const handleClearFilters = useCallback(() => {
    setSearchValue('')
    dispatch({ type: 'SET', payload: { key: 'category', value: '' } })
    dispatch({ type: 'SET', payload: { key: 'title', value: '' } })
    dispatch({ type: 'SET', payload: { key: 'difficult', value: undefined } })
    dispatch({ type: 'SET', payload: { key: 'order', value: 'newest' } })
  }, [])

  const { totalPages, puzzles, total } = useMemo(() => {
    const puzzles =
      data
        ?.map((response: PaginateResult<IPuzzleItem>) => response.data)
        ?.flat() || []
    const lastData = data?.at(-1)

    return {
      totalPages: lastData?.pages ?? 0,
      total: lastData?.total ?? 0,
      puzzles,
    }
  }, [data])

  const isLoadingInitial = isLoading || (!data && isValidating)
  const isLoadingMore =
    isLoadingInitial ||
    (size > 0 && data && typeof data[size - 1] === 'undefined')
  const isFinished = !isLoadingMore && (total === 0 || size >= totalPages)
  const hasFilters = Boolean(state.difficult || state.title)

  const handleLoadMore = useCallback(() => {
    if (!isLoadingMore && !isValidating && totalPages > size) {
      setSize((prevSize) => prevSize + 1)
    }
  }, [isLoadingMore, isValidating, size, totalPages, setSize])

  const [ref] = useIntersection<HTMLDivElement>(handleLoadMore)

  return (
    <Fragment>
      <div className="mx-auto mb-3 max-w-[600px]">
        <SearchInput
          ariaLabel="Buscar por nombre"
          handleSearch={(value) => {
            const trimmed = value.trim()

            setSearchValue(value)
            dispatch({ type: 'SET', payload: { key: 'title', value: trimmed } })
          }}
          inputClassName="text-center text-base"
          inputWrapperClassName="h-14 rounded-[18px] px-4"
          placeholder="Buscar por nombre"
          value={searchValue}
          variant="bordered"
          onValueChange={setSearchValue}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <div
          aria-label="Filtrar por nivel"
          className="flex rounded-xl border-2 border-divider p-[3px]"
          role="group"
        >
          {LEVEL_OPTIONS.map((option) => {
            const isSelected = (state.difficult ?? '') === option.value

            return (
              <Button
                key={option.label}
                aria-pressed={isSelected}
                className={twMerge(
                  'h-[34px] min-w-0 rounded-lg px-3 text-sm',
                  isSelected
                    ? 'bg-primary-100 font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300'
                    : 'bg-transparent font-medium text-default-600 hover:bg-default-100'
                )}
                radius="sm"
                variant="flat"
                onPress={() => handleSelectDifficult(option.value)}
              >
                {option.label}
              </Button>
            )
          })}
        </div>

        <OrderDropdown value={state.order} onChange={handleSelectOrder} />
      </div>

      <div className="mb-3 mt-[26px] flex min-h-[40px] flex-wrap items-center justify-center gap-x-3 gap-y-1 text-default-600">
        <span aria-atomic="true" aria-live="polite">
          {total > 0
            ? `Mostrando ${puzzles.length} de ${total}`
            : !isLoadingInitial
              ? '0 sopas de letras'
              : ''}
        </span>
        {hasFilters && (
          <Button
            className="h-auto bg-transparent px-2 py-1 font-bold text-primary hover:bg-primary-50"
            radius="md"
            variant="light"
            onPress={handleClearFilters}
          >
            Limpiar filtros
          </Button>
        )}
      </div>

      <PuzzleList
        hideOptions
        isFinished={isFinished}
        isLoading={Boolean(isLoadingMore)}
        loaderRef={ref}
        puzzles={puzzles}
        skeletonCount={4}
        onLoadMore={handleLoadMore}
      />
    </Fragment>
  )
}

export default Explore
