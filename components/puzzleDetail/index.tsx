'use client'

import { JSX, useMemo, useState } from 'react'
import { Button } from '@heroui/button'
import { Chip } from '@heroui/chip'
import { Grid3x3, HelpCircle, TrendingUp } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { twMerge } from 'tailwind-merge'

import PlayButton from '@components/playButton'
import Actions from '@components/puzzleTable/components/actions'
import StatList from '@components/statList'
import WordSearchBoard from '@components/wordSearchBoard'
import { ACCENT_BACKGROUNDS } from '@components/home/constants'
import { findWordInGrid } from '@utils/wordGrid'
import { DifficultEnum } from '@/types/puzzle'
import type { FoundWord } from '@/types/wordGrid'

import type { PuzzleDetailViewProps } from './types'

export default function PuzzleDetailView(
  props: PuzzleDetailViewProps
): JSX.Element {
  const {
    id,
    title,
    description,
    difficult,
    isPublic: initialIsPublic,
    ownerName,
    categories,
    matrix,
    questions,
    isOwner,
  } = props

  const router = useRouter()
  const [isPublic, setIsPublic] = useState(initialIsPublic)
  const [showAnswers, setShowAnswers] = useState(true)

  const rows = matrix.length
  const cols = matrix[0]?.length ?? rows

  const highlightedWords = useMemo<FoundWord[]>(() => {
    if (!isOwner || !showAnswers) return []

    return questions
      .map((question, index) => {
        const points = findWordInGrid(matrix, question.answer)

        if (!points) return null

        return { points, colorIndex: index % ACCENT_BACKGROUNDS.length }
      })
      .filter((item): item is FoundWord => item !== null)
  }, [isOwner, showAnswers, matrix, questions])

  return (
    <div className="mx-auto mb-10 w-full max-w-5xl">
      <header className="relative pb-8 pt-6 text-center">
        <div className="mx-auto max-w-xl">
          <h1 className="text-balance break-words text-[clamp(2.125rem,7vw,3rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-foreground">
            {title}
          </h1>
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5 text-sm text-default-600">
            <Chip
              classNames={{
                base: isPublic
                  ? 'h-7 rounded-[10px] border-0 bg-pastel-mint px-2.5 text-[#0b4a2c]'
                  : 'h-7 rounded-[10px] border-[1.5px] border-divider bg-transparent px-2.5 text-default-600',
                content: 'px-0 text-[13px] font-semibold',
              }}
              size="sm"
              variant={isPublic ? 'flat' : 'bordered'}
            >
              {isPublic ? 'Pública' : 'Privada'}
            </Chip>
            <span>
              Creada por{' '}
              <strong className="text-foreground">{ownerName}</strong>
            </span>
          </div>
        </div>
        <div className="mt-5 flex shrink-0 items-center justify-center gap-2 md:absolute md:right-0 md:top-6 md:mt-0">
          <PlayButton puzzleId={id} />
          {isOwner && (
            <Actions
              hidePlay
              ariaLabel="Más acciones"
              isPublic={isPublic}
              placement="bottom-end"
              puzzleId={id}
              title={title}
              onDeleted={() => router.push('/dashboard')}
              onVisibilityChange={setIsPublic}
            />
          )}
        </div>
        {description && (
          <p className="mx-auto mt-[18px] max-w-2xl text-center text-[17px] leading-relaxed text-default-600">
            {description}
          </p>
        )}
      </header>

      <div className="pb-8">
        <StatList
          className="flex flex-wrap justify-center gap-x-16 gap-y-6 sm:gap-x-24"
          list={[
            {
              label: 'Nivel',
              value: DifficultEnum[difficult],
              icon: <TrendingUp size={21} />,
              iconBg: 'bg-pastel-yellow',
            },
            {
              label: 'Tamaño',
              value: `${rows} × ${cols}`,
              icon: <Grid3x3 size={21} />,
              iconBg: 'bg-pastel-pink',
            },
            {
              label: 'Preguntas',
              value: questions.length,
              icon: <HelpCircle size={21} />,
              iconBg: 'bg-pastel-mint',
            },
          ]}
        />
      </div>

      {categories.length > 0 && (
        <ul
          aria-label="Temas"
          className="m-0 flex list-none flex-wrap justify-center gap-2 p-0 pb-9"
        >
          {categories.map((category) => (
            <li key={category}>
              <Chip
                classNames={{
                  base: 'h-auto rounded-[14px] border-0 bg-primary-100 px-3 py-1 dark:bg-primary/20',
                  content:
                    'px-0 text-sm font-semibold text-primary-700 dark:text-primary-300',
                }}
                variant="flat"
              >
                {category}
              </Chip>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-9 border-t border-divider pb-8 pt-9">
        <div className="relative mx-auto w-full max-w-[640px]">
          <WordSearchBoard
            readOnly
            boardClassName={
              !isOwner ? 'blur-sm pointer-events-none' : undefined
            }
            found={highlightedWords}
            letters={matrix}
          />
          {!isOwner && (
            <div className="absolute inset-0 z-10 grid place-items-center p-4 text-center">
              <span className="rounded-xl bg-content1/85 px-4 py-2 text-lg font-semibold text-foreground backdrop-blur-sm">
                Solo es visible para el creador
              </span>
            </div>
          )}
        </div>

        <section className="mx-auto w-full max-w-3xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
              Preguntas
            </h2>
            <Button
              className="bg-primary-100 font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300"
              radius="md"
              variant="flat"
              onPress={() => setShowAnswers((prev) => !prev)}
            >
              {showAnswers ? 'Ocultar respuestas' : 'Mostrar respuestas'}
            </Button>
          </div>
          <ol className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 sm:grid-cols-2">
            {questions.map((question, index) => (
              <li
                key={question._id}
                className={twMerge(
                  'flex min-h-[100px] flex-col justify-between gap-2.5 rounded-2xl px-[18px] py-4 leading-[1.35] text-ink',
                  ACCENT_BACKGROUNDS[index % ACCENT_BACKGROUNDS.length]
                )}
              >
                <span>{question.label}</span>
                {showAnswers ? (
                  <strong className="text-xl font-extrabold leading-[1.2] tracking-[-0.02em]">
                    {question.answer}
                  </strong>
                ) : (
                  <strong
                    aria-label="Respuesta oculta"
                    className="text-xl font-extrabold leading-[1.2] tracking-[0.14em]"
                    role="img"
                  >
                    ••••
                  </strong>
                )}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
