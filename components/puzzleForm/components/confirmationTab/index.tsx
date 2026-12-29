'use client'

import { useMemo, useState, type JSX } from 'react'
import { Button } from '@heroui/button'
import { Chip } from '@heroui/chip'
import { Grid3x3, HelpCircle, RefreshCw, TrendingUp } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

import { ACCENT_BACKGROUNDS } from '@components/home/constants'
import WordSearchBoard from '@components/wordSearchBoard'
import { findWordInGrid } from '@utils/wordGrid'
import { DifficultEnum } from '@/types/puzzle'
import type { FoundWord } from '@/types/wordGrid'

import type { ConfirmationTabProps } from './types'

const secondaryButtonClassName =
  'bg-primary-100 font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300'

export function ConfirmationTab(props: ConfirmationTabProps): JSX.Element {
  const {
    title,
    description,
    questions = [],
    difficult,
    numberOfRows,
    handleBack,
    categories = [],
    matrix = [],
    regenerateBoard,
    isUpdate,
    isSubmitting = false,
  } = props

  const [showAnswers, setShowAnswers] = useState(true)

  const rows = matrix.length || numberOfRows
  const cols = matrix[0]?.length ?? rows

  const highlightedWords = useMemo<FoundWord[]>(() => {
    if (!showAnswers || matrix.length === 0) return []

    return questions
      .map((question, index) => {
        const points = findWordInGrid(matrix, question.answer)

        if (!points) return null

        return { points, colorIndex: index % ACCENT_BACKGROUNDS.length }
      })
      .filter((item): item is FoundWord => item !== null)
  }, [showAnswers, matrix, questions])

  const stats = [
    {
      label: 'Nivel',
      value: DifficultEnum[difficult],
      icon: <TrendingUp aria-hidden="true" size={21} />,
      iconBg: 'bg-pastel-yellow',
    },
    {
      label: 'Tamaño',
      value: `${rows} × ${cols}`,
      icon: <Grid3x3 aria-hidden="true" size={21} />,
      iconBg: 'bg-pastel-pink',
    },
    {
      label: 'Preguntas',
      value: questions.length,
      icon: <HelpCircle aria-hidden="true" size={21} />,
      iconBg: 'bg-pastel-mint',
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[960px] pb-10 text-center">
      <section className="border-t border-divider py-10">
        <h2 className="text-balance break-words text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
          {title}
        </h2>
        {description && (
          <p className="mx-auto mb-7 mt-3.5 max-w-[52ch] text-balance text-[17px] leading-relaxed text-default-600">
            {description}
          </p>
        )}
        <dl className="mb-7 mt-7 flex flex-wrap justify-center gap-x-14 gap-y-[18px]">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex min-w-[80px] flex-col items-center"
            >
              <span
                className={twMerge(
                  'mb-2 grid h-11 w-11 place-items-center rounded-full text-ink',
                  stat.iconBg
                )}
              >
                {stat.icon}
              </span>
              <dt className="order-2 text-sm leading-[1.3] text-default-600">
                {stat.label}
              </dt>
              <dd className="order-1 m-0 text-2xl font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
        {categories.length > 0 && (
          <ul
            aria-label="Categorías"
            className="m-0 flex list-none flex-wrap justify-center gap-2 p-0"
          >
            {categories.map((category, index) => (
              <li key={`${category}-${index}`}>
                <Chip
                  classNames={{
                    base: 'h-auto rounded-[14px] border-2 border-divider bg-transparent px-3 py-1',
                    content:
                      'whitespace-normal break-words px-0 text-sm text-foreground',
                  }}
                  variant="bordered"
                >
                  {category}
                </Chip>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="border-t border-divider py-10">
        <h2 className="text-balance text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
          Tablero
        </h2>
        <div className="mx-auto mb-4 mt-5 max-w-[600px]">
          <WordSearchBoard readOnly found={highlightedWords} letters={matrix} />
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            className={secondaryButtonClassName}
            radius="md"
            startContent={<RefreshCw aria-hidden="true" size={18} />}
            variant="flat"
            onPress={regenerateBoard}
          >
            Otro tablero
          </Button>
          <Button
            className={secondaryButtonClassName}
            radius="md"
            variant="flat"
            onPress={() => setShowAnswers((prev) => !prev)}
          >
            {showAnswers ? 'Ocultar respuestas' : 'Mostrar respuestas'}
          </Button>
        </div>
      </section>

      <section className="border-t border-divider py-10">
        <h2 className="text-balance text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
          Preguntas
        </h2>
        <ol className="m-0 mt-5 flex list-none flex-wrap justify-center gap-2.5 p-0">
          {questions.map((question, index) => (
            <li
              key={index}
              className={twMerge(
                'flex min-h-[110px] max-w-[320px] flex-[1_1_250px] flex-col items-center justify-center gap-2 rounded-2xl px-[18px] py-4 text-balance leading-[1.35] text-ink',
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

      <section className="border-t border-divider pb-0 pt-10">
        <h2 className="text-balance text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
          ¿Todo listo?
        </h2>
        <p className="mx-auto mb-[22px] mt-3.5 max-w-[52ch] text-balance text-[17px] leading-relaxed text-default-600">
          Tu sopa será pública y otros usuarios podrán jugarla. Podrás editarla
          o eliminarla cuando quieras desde tu perfil.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            className={twMerge(
              secondaryButtonClassName,
              'h-[50px] px-[30px] text-base'
            )}
            isDisabled={isSubmitting}
            radius="md"
            variant="flat"
            onPress={handleBack}
          >
            Volver
          </Button>
          <Button
            className="h-[50px] px-[30px] text-base font-bold"
            color="primary"
            isDisabled={isSubmitting}
            isLoading={isSubmitting}
            radius="md"
            type="submit"
          >
            {isUpdate ? 'Actualizar sopa de letras' : 'Crear sopa de letras'}
          </Button>
        </div>
      </section>
    </div>
  )
}
