import { type JSX } from 'react'
import { Chip } from '@heroui/chip'
import NextLink from 'next/link'
import { twMerge } from 'tailwind-merge'

import { DifficultEnum, type Difficult, type IPuzzleItem } from '@/types/puzzle'

import Options from '../options/index'

const MAX_VISIBLE_CATEGORIES = 2

const CATEGORY_CHIP_CLASS_NAMES = {
  base: 'h-[22px] max-w-full rounded-[12px] border-0 bg-primary-100 px-2.5 dark:bg-primary/20',
  content:
    'truncate px-0 text-xs font-semibold leading-none text-primary-700 dark:text-primary-300',
}

const LEVEL_STYLES: Record<Difficult, string> = {
  easy: 'bg-pastel-mint text-ink',
  medium: 'bg-pastel-yellow text-ink',
  hard: 'bg-pastel-pink text-ink',
}

interface PuzzleCardProps extends IPuzzleItem {
  questionsCount?: number
  hideOptions?: boolean
}

function PuzzleCard(props: PuzzleCardProps): JSX.Element {
  const {
    title,
    description,
    categories,
    cols,
    difficult,
    questionCount,
    questionsCount,
    _id,
    hideOptions,
  } = props

  const count = questionsCount ?? questionCount ?? 0
  const difficultyLabel = DifficultEnum[difficult] ?? difficult
  const descriptionText = description?.trim()
  const visibleCategories = categories.slice(0, MAX_VISIBLE_CATEGORIES)
  const hiddenCategoriesCount = categories.length - visibleCategories.length

  return (
    <li className="group relative flex min-h-[206px] min-w-0 flex-col rounded-[22px] border-2 border-divider bg-content1 transition-colors hover:border-primary">
      {!hideOptions && (
        <div className="absolute right-3 top-3 z-10">
          <Options puzzleId={_id} />
        </div>
      )}
      <div className="flex flex-1 min-w-0 flex-col items-center justify-center gap-2.5 px-5 py-[22px]">
        <h2 className="text-balance break-words text-[26px] font-extrabold leading-[1.08] tracking-[-0.035em] text-foreground">
          <NextLink
            className="text-inherit no-underline transition-colors after:absolute after:-inset-[2px] after:rounded-[22px] group-hover:text-primary focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
            href={`/puzzle/${_id}/detail`}
          >
            {title}
          </NextLink>
        </h2>
        {descriptionText && (
          <p className="line-clamp-2 max-w-full text-sm text-default-600">
            {descriptionText}
          </p>
        )}
        {categories.length > 0 && (
          <ul
            aria-label="Categorías"
            className="m-0 flex w-full list-none flex-row flex-wrap justify-center gap-1.5 p-0"
          >
            {visibleCategories.map((category) => (
              <li key={category._id} className="max-w-full">
                <Chip
                  classNames={CATEGORY_CHIP_CLASS_NAMES}
                  size="sm"
                  variant="flat"
                >
                  {category.name}
                </Chip>
              </li>
            ))}
            {hiddenCategoriesCount > 0 && (
              <li>
                <Chip
                  aria-label={`${hiddenCategoriesCount} ${hiddenCategoriesCount === 1 ? 'categoría más' : 'categorías más'}`}
                  classNames={{
                    ...CATEGORY_CHIP_CLASS_NAMES,
                    base: 'h-[22px] rounded-[12px] border-0 bg-primary-100 px-2 dark:bg-primary/20',
                  }}
                  size="sm"
                  variant="flat"
                >
                  +{hiddenCategoriesCount}
                </Chip>
              </li>
            )}
          </ul>
        )}
      </div>
      <div className="mx-[18px] flex min-h-[54px] items-center justify-center gap-3.5 whitespace-nowrap border-t border-divider py-[13px] text-sm text-default-600">
        <Chip
          classNames={{
            base: twMerge(
              'h-auto rounded-[10px] border-0 px-2.5 py-[3px]',
              LEVEL_STYLES[difficult]
            ),
            content: 'px-0 text-[13px] font-semibold',
          }}
          size="sm"
          variant="flat"
        >
          {difficultyLabel}
        </Chip>
        {cols ? (
          <span>
            {cols} × {cols}
          </span>
        ) : null}
        <span>
          {count} {count === 1 ? 'pregunta' : 'preguntas'}
        </span>
      </div>
    </li>
  )
}

export default PuzzleCard
