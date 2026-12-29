'use client'

import { type JSX, useCallback, useEffect, useReducer, useRef } from 'react'
import NextLink from 'next/link'
import useSWR from 'swr'
import { Button, Chip, Pagination, Spinner } from '@heroui/react'
import dayjs from 'dayjs'
import { Clock, Users } from 'lucide-react'

import SearchInput from '@components/searchInput'
import SegmentedControl from '@components/segmentedControl'
import type { SegmentedOption } from '@components/segmentedControl/types'
import { reducer } from '@utils/reducer'
import { getPaginatedUserHistory } from '@lib/queries/game'
import {
  type GameHistoryModeFilter,
  GameModeEnum,
  type PaginatedGameHistoryResponse,
} from '@/types/game'
import { DifficultEnum } from '@/types/puzzle'

import { formatDurationMs } from './utils'

interface GameHistoryListProps {
  userId: string
}

interface HistorySearchState {
  page: number
  search: string
  mode: GameHistoryModeFilter
}

const PAGE_SIZE = 8
const SEARCH_DEBOUNCE_MS = 300

const MODE_OPTIONS: SegmentedOption<GameHistoryModeFilter>[] = [
  { value: 'all', label: 'Todos' },
  { value: 'word', label: GameModeEnum.word },
  { value: 'clue', label: GameModeEnum.clue },
]

async function fetcher(
  params: HistorySearchState & { userId: string }
): Promise<PaginatedGameHistoryResponse> {
  if (!params.userId) return { data: [], total: 0, pages: 0 }

  return getPaginatedUserHistory({
    userId: params.userId,
    search: params.search,
    mode: params.mode,
    page: params.page,
    pageSize: PAGE_SIZE,
  })
}

function GameHistoryList({ userId }: GameHistoryListProps): JSX.Element {
  const [state, dispatch] = useReducer(reducer<HistorySearchState>, {
    page: 1,
    search: '',
    mode: 'all',
  })
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    }
  }, [])

  const {
    data: { data: games, total, pages },
    isLoading,
  } = useSWR({ ...state, userId }, fetcher, {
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

  const handleMode = useCallback((value: GameHistoryModeFilter) => {
    dispatch({ type: 'SET', payload: { key: 'mode', value } })
    dispatch({ type: 'SET', payload: { key: 'page', value: 1 } })
  }, [])

  const handlePage = useCallback((value: number) => {
    dispatch({ type: 'SET', payload: { key: 'page', value } })
  }, [])

  const clearFilters = useCallback(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    dispatch({ type: 'SET', payload: { key: 'search', value: '' } })
    dispatch({ type: 'SET', payload: { key: 'mode', value: 'all' } })
    dispatch({ type: 'SET', payload: { key: 'page', value: 1 } })
  }, [])

  const hasFilters = Boolean(state.search) || state.mode !== 'all'
  const start = total > 0 ? (state.page - 1) * PAGE_SIZE + 1 : 0
  const end = total > 0 ? start + games.length - 1 : 0

  return (
    <section
      aria-label="Partidas terminadas"
      className="mb-8 border-t border-divider pb-7 pt-10"
    >
      <h2 className="text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
        Tus partidas
      </h2>
      <div className="mb-4 mt-5 flex flex-wrap gap-2.5">
        <SegmentedControl
          hideLabel
          label="Filtrar por modo"
          options={MODE_OPTIONS}
          size="sm"
          value={state.mode}
          onChange={handleMode}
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

      {isLoading ? (
        <div className="grid min-h-[320px] place-items-center">
          <Spinner color="primary" label="Cargando..." />
        </div>
      ) : games.length > 0 ? (
        <div>
          <div className="hidden items-center gap-4 border-b border-divider pb-2.5 text-xs font-semibold text-default-500 md:flex">
            <span className="min-w-0 flex-1">Sopa de letras</span>
            <span className="w-20 shrink-0 text-center">Posición</span>
            <span className="w-24 shrink-0 text-center">Modo</span>
          </div>
          <ul className="m-0 min-h-[280px] list-none p-0 max-md:border-t max-md:border-divider">
            {games.map((game) => {
              const difficultyLabel =
                DifficultEnum[game.difficult] ?? game.difficult
              const modeLabel = GameModeEnum[game.mode]

              return (
                <li
                  key={game._id}
                  className="flex flex-col gap-3 border-b border-divider py-4 md:flex-row md:items-center md:gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <NextLink
                      className="break-words text-base font-bold text-foreground transition-colors hover:text-primary hover:underline"
                      href={`/game/${game._id}/results`}
                    >
                      {game.puzzleTitle}
                    </NextLink>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-default-600">
                      <span>{dayjs(game.finishedAt).format('DD/MM/YYYY')}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock aria-hidden="true" size={13} />
                        {formatDurationMs(game.durationMs)}
                      </span>
                      <span>
                        {game.myWordsCount}/{game.totalWords} palabras
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users aria-hidden="true" size={13} />
                        {game.playersCount}
                      </span>
                      <span>Nivel {difficultyLabel.toLowerCase()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 md:w-20 md:shrink-0 md:justify-center">
                    <span
                      className={
                        game.isWinner
                          ? 'text-sm font-extrabold text-foreground'
                          : 'text-sm font-bold text-default-600'
                      }
                    >
                      {game.position > 0 ? `#${game.position}` : '—'}
                    </span>
                    <div className="md:hidden">
                      <Chip
                        classNames={{
                          base: 'h-7 rounded-[10px] border-0 bg-primary-100 px-2.5 dark:bg-primary/20',
                          content:
                            'px-0 text-xs font-semibold text-primary-700 dark:text-primary-300',
                        }}
                        size="sm"
                        variant="flat"
                      >
                        {modeLabel}
                      </Chip>
                    </div>
                  </div>

                  <div className="hidden justify-center md:flex md:w-24 md:shrink-0">
                    <Chip
                      classNames={{
                        base: 'h-7 rounded-[10px] border-0 bg-primary-100 px-2.5 dark:bg-primary/20',
                        content:
                          'px-0 text-xs font-semibold text-primary-700 dark:text-primary-300',
                      }}
                      size="sm"
                      variant="flat"
                    >
                      {modeLabel}
                    </Chip>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-divider px-6 py-12 text-center">
          <p className="text-base font-semibold text-foreground">
            {hasFilters
              ? 'No encontramos partidas con esos filtros.'
              : 'Todavía no has terminado ninguna partida.'}
          </p>
          <p className="mt-1 text-sm text-default-600">
            {hasFilters
              ? 'Prueba con otra búsqueda o limpia los filtros.'
              : 'Cuando completes una sopa de letras aparecerá aquí.'}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            {hasFilters ? (
              <Button
                className="font-bold"
                color="primary"
                radius="md"
                variant="flat"
                onPress={clearFilters}
              >
                Limpiar filtros
              </Button>
            ) : (
              <NextLink
                className="inline-flex h-10 items-center justify-center rounded-medium bg-primary px-5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                href="/explore"
              >
                Explorar sopas
              </NextLink>
            )}
          </div>
        </div>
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
            page={state.page}
            total={Math.max(1, pages)}
            onChange={handlePage}
          />
        </div>
      )}
    </section>
  )
}

export default GameHistoryList
