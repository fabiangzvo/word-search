import { type JSX } from 'react'

import { GameModeEnum, type IGameHistoryStats } from '@/types/game'
import { DifficultEnum } from '@/types/puzzle'

import { formatDurationMs, formatTotalTime } from '../../utils'

interface InsightsRowProps {
  stats: IGameHistoryStats
}

function InsightsRow({ stats }: InsightsRowProps): JSX.Element {
  const favoriteDifficulty = stats.favoriteDifficulty
    ? DifficultEnum[stats.favoriteDifficulty]
    : '—'
  const favoriteMode = stats.favoriteMode
    ? GameModeEnum[stats.favoriteMode]
    : '—'

  const items = [
    {
      label: 'Tiempo total',
      value: formatTotalTime(stats.totalDurationMs),
    },
    {
      label: 'Tiempo promedio',
      value: formatDurationMs(stats.avgDurationMs),
    },
    {
      label: 'Récord palabras',
      value: stats.bestWordsInGame > 0 ? stats.bestWordsInGame : '—',
    },
    {
      label: 'Favorito',
      value:
        stats.favoriteDifficulty || stats.favoriteMode
          ? `${favoriteDifficulty} · ${favoriteMode}`
          : '—',
    },
  ]

  return (
    <dl className="m-0 grid grid-cols-2 gap-3 pb-10 md:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col justify-center rounded-2xl border-2 border-divider bg-content1 px-4 py-3.5"
        >
          <dt className="text-xs font-medium text-default-500">{item.label}</dt>
          <dd className="m-0 mt-1 truncate text-lg font-extrabold leading-tight tracking-[-0.02em] text-foreground">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default InsightsRow
