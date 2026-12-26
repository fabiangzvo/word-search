'use client'

import { type JSX } from 'react'
import { Button } from '@heroui/button'
import { Tooltip } from '@heroui/tooltip'
import { Pencil, Trash2 } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

import { ACCENT_BACKGROUNDS } from '@components/home/constants'

import { QuestionForm } from '../questionForm'
import { type QuestionItemProps } from './types'

export function QuestionItem(props: QuestionItemProps): JSX.Element {
  const {
    index,
    question,
    answer,
    isEditing,
    isRemoved,
    questionError,
    answerError,
    draftQuestion,
    draftAnswer,
    editError,
    onStartEdit,
    onDraftQuestionChange,
    onDraftAnswerChange,
    onSaveEdit,
    onCancelEdit,
    onRemove,
    onUndo,
  } = props

  if (isRemoved) {
    return (
      <li className="flex min-h-[190px] flex-col items-center justify-center gap-2.5 rounded-[18px] border-2 border-dashed border-divider bg-transparent p-4 text-default-600">
        <p className="m-0">Pregunta eliminada</p>
        <Button
          className="bg-primary-100 font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300"
          radius="md"
          variant="flat"
          onPress={onUndo}
        >
          Deshacer
        </Button>
      </li>
    )
  }

  if (isEditing) {
    return (
      <li>
        <QuestionForm
          answer={draftAnswer}
          error={editError}
          question={draftQuestion}
          onAnswerChange={onDraftAnswerChange}
          onCancel={onCancelEdit}
          onQuestionChange={onDraftQuestionChange}
          onSave={onSaveEdit}
        />
      </li>
    )
  }

  const hasError = Boolean(questionError || answerError)

  return (
    <li
      className={twMerge(
        'flex min-h-[190px] flex-col items-center justify-between gap-2.5 rounded-[18px] px-[18px] pb-2.5 pt-5 text-ink',
        ACCENT_BACKGROUNDS[index % ACCENT_BACKGROUNDS.length],
        hasError && 'ring-2 ring-danger'
      )}
    >
      <p className="m-0 text-balance break-words leading-[1.4]">
        {question || 'Sin pregunta'}
      </p>
      <strong className="break-words text-2xl font-extrabold leading-[1.15] tracking-[-0.03em]">
        {answer || 'Sin respuesta'}
      </strong>
      {hasError && (
        <p className="m-0 text-[13px] font-semibold text-[#A3123A]">
          {questionError || answerError}
        </p>
      )}
      <div className="flex gap-1">
        <Tooltip content="Editar">
          <Button
            isIconOnly
            aria-label={`Editar la pregunta de ${answer || index + 1}`}
            className="h-10 w-10 rounded-xl text-ink data-[hover=true]:bg-white/55 data-[hover=true]:text-ink"
            variant="light"
            onPress={onStartEdit}
          >
            <Pencil aria-hidden="true" size={18} />
          </Button>
        </Tooltip>
        <Tooltip content="Eliminar">
          <Button
            isIconOnly
            aria-label={`Eliminar la pregunta de ${answer || index + 1}`}
            className="h-10 w-10 rounded-xl text-ink data-[hover=true]:bg-white/55 data-[hover=true]:text-ink"
            variant="light"
            onPress={onRemove}
          >
            <Trash2 aria-hidden="true" size={18} />
          </Button>
        </Tooltip>
      </div>
    </li>
  )
}
