'use client'

import { type JSX } from 'react'
import { Button } from '@heroui/button'
import { Lightbulb, RefreshCw } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

import { GAME_MESSAGES, SECTION_IDS } from '@components/home/constants'
import { usePlayground } from '@components/home/components/playgroundProvider'

import Board from './components/board'
import ProgressHeader from './components/progressHeader'
import SettingsBar from './components/settingsBar'
import WordChips from './components/wordChips'
import type { PlaygroundProps } from './types'

export default function Playground({
  className,
}: PlaygroundProps): JSX.Element {
  const game = usePlayground()
  const { settings, board, foundIndexes, totalWords, isCompleted } = game

  return (
    <section
      className={twMerge(
        'mx-auto w-full max-w-[620px] scroll-mt-24 pb-14',
        className
      )}
      id={SECTION_IDS.playground}
    >
      <SettingsBar
        cols={board.cols}
        difficulty={settings.difficulty}
        rows={board.rows}
        onDifficultyChange={game.setDifficulty}
        onSizeChange={game.setSize}
      />
      <ProgressHeader
        counter={GAME_MESSAGES.counter(foundIndexes.length, totalWords)}
        foundIndexes={foundIndexes}
        title={
          isCompleted
            ? GAME_MESSAGES.titleCompleted
            : GAME_MESSAGES.title(totalWords)
        }
        total={totalWords}
      />
      <Board
        key={game.sessionId}
        board={board}
        foundIndexes={foundIndexes}
        hint={game.hint}
        isCompleted={isCompleted}
        onAnnounce={game.announce}
        onStart={game.markStarted}
        onSubmit={game.submitSelection}
      />
      <WordChips
        foundIndexes={foundIndexes}
        words={board.placements.map(({ word }) => word)}
      />
      <p
        aria-atomic="true"
        aria-live="polite"
        className="mb-3.5 mt-3 min-h-[26px] text-center text-default-600"
      >
        {game.message}
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button
          className="font-bold"
          color="primary"
          radius="lg"
          size="lg"
          startContent={<Lightbulb aria-hidden="true" size={20} />}
          variant="flat"
          onPress={game.requestHint}
        >
          Pista
        </Button>
        <Button
          className="font-bold"
          color="primary"
          radius="lg"
          size="lg"
          startContent={<RefreshCw aria-hidden="true" size={20} />}
          variant="flat"
          onPress={game.shuffle}
        >
          Otro tablero
        </Button>
      </div>
    </section>
  )
}
