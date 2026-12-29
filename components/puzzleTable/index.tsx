'use client'

import { JSX, useCallback, useEffect, useReducer, useRef } from 'react'
import useSWR from 'swr'
import NextLink from 'next/link'
import { Button } from '@heroui/button'

import SearchInput from '@components/searchInput'
import SegmentedControl from '@components/segmentedControl'
import type { SegmentedOption } from '@components/segmentedControl/types'
import { reducer } from '@utils/reducer'
import { getPaginatePuzzle } from '@lib/queries/puzzle'
import {
  DifficultEnum,
  IPuzzleItem,
  PaginatePuzzleResponse,
} from '@/types/puzzle'

import Table from './components/table'
import type { DifficultyFilter, PuzzleTableProps, SearchState } from './types'

const PAGE_SIZE = 5
const SEARCH_DEBOUNCE_MS = 300

const DIFFICULTY_FILTER_OPTIONS: SegmentedOption<DifficultyFilter>[] = [
  { value: 'all', label: 'Todas' },
  { value: 'easy', label: DifficultEnum.easy },
  { value: 'medium', label: DifficultEnum.medium },
  { value: 'hard', label: DifficultEnum.hard },
]

async function fetcher(
  params: SearchState & { owner: string }
): Promise<PaginatePuzzleResponse<IPuzzleItem>> {
  if (!params.owner) return { data: [], total: 0, pages: 0 }

  const filters: Record<string, string> = { owner: params.owner }

  if (params.search) filters.title = params.search
  if (params.difficult !== 'all') filters.difficult = params.difficult

  return getPaginatePuzzle<IPuzzleItem>({
    filters,
    projection: {
      questionsCount: { $size: '$questions' },
      title: true,
      difficult: true,
      isPublic: true,
      _id: { $toString: '$_id' },
    },
    page: params.page,
    pageSize: PAGE_SIZE,
    orderBy: 'createdAt',
  })
}

function PuzzleTable({ userId }: PuzzleTableProps): JSX.Element {
  const [state, dispatch] = useReducer(reducer<SearchState>, {
    page: 1,
    search: '',
    difficult: 'all',
  })
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    }
  }, [])

  const {
    data: { data, total, pages },
    isLoading,
    mutate,
  } = useSWR({ ...state, owner: userId }, fetcher, {
    fallbackData: { data: [], total: 0, pages: 0 },
    keepPreviousData: true,
  })

  const applySearch = useCallback((value: string) => {
    dispatch({ type: 'SET', payload: { key: 'search', value: value.trim() } })
    dispatch({ type: 'SET', payload: { key: 'page', value: 1 } })
  }, [])

  const handleSubmit = useCallback(
    (value: string) => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
      applySearch(value)
    },
    [applySearch]
  )

  const handleValueChange = useCallback(
    (value: string) => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
      searchTimerRef.current = setTimeout(() => {
        applySearch(value)
      }, SEARCH_DEBOUNCE_MS)
    },
    [applySearch]
  )

  const handleDifficulty = useCallback((value: DifficultyFilter) => {
    dispatch({ type: 'SET', payload: { key: 'difficult', value } })
    dispatch({ type: 'SET', payload: { key: 'page', value: 1 } })
  }, [])

  const handlePage = useCallback((value: number) => {
    dispatch({ type: 'SET', payload: { key: 'page', value } })
  }, [])

  const hasFilters = Boolean(state.search) || state.difficult !== 'all'

  return (
    <section className="mb-8 border-t border-divider pb-7 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
          Tus sopas de letras
        </h2>
        <Button
          as={NextLink}
          className="h-[46px] px-5 text-[15px] font-bold"
          color="primary"
          href="/puzzle/create"
          radius="md"
          size="lg"
        >
          Crear sopa de letras
        </Button>
      </div>
      <div className="mb-2 mt-5 flex flex-wrap gap-2.5">
        <SegmentedControl
          hideLabel
          label="Filtrar por nivel"
          options={DIFFICULTY_FILTER_OPTIONS}
          size="sm"
          value={state.difficult}
          onChange={handleDifficulty}
        />
        <SearchInput
          ariaLabel="Buscar por nombre"
          className="flex-[1_1_190px]"
          handleSearch={handleSubmit}
          placeholder="Buscar por nombre"
          variant="bordered"
          onValueChange={handleValueChange}
        />
      </div>
      <Table
        handlePage={handlePage}
        hasFilters={hasFilters}
        isLoading={isLoading}
        page={state.page}
        pageSize={PAGE_SIZE}
        puzzles={data}
        refreshData={mutate}
        total={total}
        totalPages={pages}
      />
    </section>
  )
}

export default PuzzleTable
