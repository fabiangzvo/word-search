'use client'

import { useId, useState, type FormEvent, type JSX } from 'react'
import { Button } from '@heroui/button'
import { Input } from '@heroui/input'

import SizeField from '@components/sizeField'
import { sectionTitle } from '@components/primitives'
import { usePlayground } from '@components/home/components/playgroundProvider'
import {
  CUSTOM_WORDS_ERRORS,
  DEFAULT_CUSTOM_PUZZLE,
  SECTION_IDS,
} from '@components/home/constants'
import type { CustomWordsError } from '@/types/wordGrid'
import { scrollToId } from '@utils/dom'
import { parseBoardSize, validateCustomWords } from '@utils/wordGrid'

import type { CustomPuzzleFormProps } from './types'

function getErrorMessage(error: CustomWordsError): string {
  switch (error.type) {
    case 'invalid-word':
      return CUSTOM_WORDS_ERRORS.invalidWord(error.word)
    case 'too-few':
      return CUSTOM_WORDS_ERRORS.tooFew
    case 'too-many':
      return CUSTOM_WORDS_ERRORS.tooMany(error.count)
  }
}

export default function CustomPuzzleForm(
  props: CustomPuzzleFormProps
): JSX.Element {
  const { title, description } = props
  const { playCustom } = usePlayground()
  const errorId = useId()

  const [words, setWords] = useState<string>(DEFAULT_CUSTOM_PUZZLE.words)
  const [cols, setCols] = useState<string>(DEFAULT_CUSTOM_PUZZLE.cols)
  const [rows, setRows] = useState<string>(DEFAULT_CUSTOM_PUZZLE.rows)
  const [error, setError] = useState('')

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()

    const result = validateCustomWords(words)

    if (result.error) return setError(getErrorMessage(result.error))

    const parsedCols = parseBoardSize(cols)
    const parsedRows = parseBoardSize(rows)

    if (!parsedCols || !parsedRows) return setError(CUSTOM_WORDS_ERRORS.size)

    setError('')
    playCustom({ words: result.words, cols: parsedCols, rows: parsedRows })
    scrollToId(SECTION_IDS.playground)
  }

  const clearError = (): void => setError('')

  return (
    <section className="mx-auto mb-14 w-full max-w-5xl rounded-[28px] bg-pastel-butter px-7 py-10 text-ink">
      <h2 className={sectionTitle({ class: 'mb-3 text-ink' })}>{title}</h2>
      <p className="max-w-[32em] text-lg">{description}</p>
      <form
        noValidate
        className="mt-[22px] flex flex-wrap items-end gap-3.5"
        onSubmit={onSubmit}
      >
        <Input
          aria-describedby={errorId}
          autoComplete="off"
          classNames={{
            base: 'basis-full',
            label: '!text-base !font-medium !text-ink',
            inputWrapper:
              'h-[52px] border-2 border-ink bg-white data-[hover=true]:border-ink group-data-[focus=true]:border-ink',
            input: '!text-ink',
          }}
          label="Entre 3 y 8 palabras, separadas por comas"
          labelPlacement="outside"
          radius="lg"
          value={words}
          variant="bordered"
          onValueChange={(value) => {
            clearError()
            setWords(value)
          }}
        />
        <SizeField
          className="h-[52px] border-ink bg-white px-1.5 text-ink"
          colsValue={cols}
          describedBy={errorId}
          label="Tamaño"
          labelClassName="text-base font-medium text-ink"
          rowsValue={rows}
          onColsChange={(value) => {
            clearError()
            setCols(value)
          }}
          onRowsChange={(value) => {
            clearError()
            setRows(value)
          }}
        />
        <Button
          className="h-[52px] font-bold"
          color="primary"
          radius="lg"
          size="lg"
          type="submit"
        >
          Crear y jugar
        </Button>
      </form>
      <p
        aria-atomic="true"
        aria-live="polite"
        className="mt-2 text-base font-medium text-[#A3123A] empty:mt-0"
        id={errorId}
      >
        {error}
      </p>
    </section>
  )
}
