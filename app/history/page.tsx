import { type JSX } from 'react'
import { redirect } from 'next/navigation'
import { Crown, Gamepad2, Sparkles } from 'lucide-react'

import { getSession } from '@lib/session'
import { getUserHistoryStats } from '@lib/queries/game'
import mongooseConnect from '@lib/db'
import StatList from '@components/statList'
import GameHistoryList from '@components/gameHistory'
import InsightsRow from '@components/gameHistory/components/insightsRow'

async function HistoryPage(): Promise<JSX.Element> {
  const session = await getSession()

  if (!session?.user?.id) redirect('/login')

  await mongooseConnect()
  const stats = await getUserHistoryStats(session.user.id)

  return (
    <div className="mx-auto min-h-[70vh] w-full max-w-5xl">
      <div className="pb-9 pt-6">
        <h1 className="text-[clamp(2.25rem,7vw,3rem)] font-extrabold leading-none tracking-[-0.035em] text-foreground">
          Historial
        </h1>
        <p className="mt-2.5 text-base text-default-600">
          Todas las partidas en las que has participado
        </p>
      </div>

      <div className="pb-8">
        <StatList
          className="grid-cols-3 max-sm:grid-cols-2"
          list={[
            {
              label: 'Terminadas',
              value: stats.totalFinished,
              icon: <Gamepad2 aria-hidden="true" size={21} />,
              iconBg: 'bg-pastel-mint',
            },
            {
              label: 'Victorias',
              value: stats.totalWon,
              icon: <Crown aria-hidden="true" size={21} />,
              iconBg: 'bg-pastel-yellow',
            },
            {
              label: 'Palabras',
              value: stats.totalWordsFound,
              icon: <Sparkles aria-hidden="true" size={21} />,
              iconBg: 'bg-pastel-sky',
            },
          ]}
        />
      </div>

      <InsightsRow stats={stats} />
      <GameHistoryList userId={session.user.id} />
    </div>
  )
}

export default HistoryPage
