import { type JSX } from 'react'
import NextLink from 'next/link'
import { Puzzle, Globe, Gamepad2, Crown, History } from 'lucide-react'

import { getSession } from '@lib/session'
import { getPuzzleStats } from '@lib/queries/puzzle'
import PuzzleTable from '@components/puzzleTable'
import mongooseConnect from '@lib/db'
import StatList from '@components/statList'

async function Dashboard(): Promise<JSX.Element> {
  await mongooseConnect()

  const session = await getSession()
  const stats = await getPuzzleStats(session?.user?.id!)

  return (
    <div className="mx-auto min-h-[70vh] w-full max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-9 pt-6">
        <h1 className="text-[clamp(2.25rem,7vw,3rem)] font-extrabold leading-none tracking-[-0.035em] text-foreground">
          Hola, {session?.user.name ?? '👋'}
        </h1>
        <NextLink
          className="inline-flex h-[46px] items-center justify-center gap-2 rounded-medium border-2 border-primary bg-transparent px-5 text-[15px] font-bold text-primary transition-colors hover:bg-primary-50 dark:hover:bg-primary/10"
          href="/history"
        >
          <History aria-hidden="true" size={18} />
          Historial
        </NextLink>
      </div>
      <div className="pb-10">
        <StatList
          list={[
            {
              label: 'Creadas',
              value: stats.totalPuzzles,
              icon: <Puzzle size={21} />,
              iconBg: 'bg-pastel-yellow',
            },
            {
              label: 'Publicadas',
              value: stats.publicPuzzles,
              icon: <Globe size={21} />,
              iconBg: 'bg-pastel-pink',
            },
            {
              label: 'Jugadas',
              value: stats.gamesPlayed,
              icon: <Gamepad2 size={21} />,
              iconBg: 'bg-pastel-mint',
            },
            {
              label: 'Ganadas',
              value: stats.gamesWon,
              icon: <Crown size={21} />,
              iconBg: 'bg-pastel-sky',
            },
          ]}
        />
      </div>
      <PuzzleTable userId={session?.user?.id!} />
    </div>
  )
}

export default Dashboard
