'use client'

import { type JSX, useCallback, useState } from 'react'
import { Button } from '@heroui/button'
import { Plus } from 'lucide-react'

import { normalizeWord } from '@utils/wordGrid'

import { CategorySection } from '../categorySection'
import { QuestionItem } from '../questionItem'
import type { QuestionValidationError } from '../questionItem/types'
import { type QuestionsTabProps } from './types'

const ANSWER_PATTERN = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ]+$/

export function QuestionsTab(props: QuestionsTabProps): JSX.Element {
  const {
    questions,
    errors,
    categories,
    maxWordLength,
    handleAdd,
    handleRemove,
    onUpdateQuestion,
    handleNext,
    handleBack,
    updateCategory,
  } = props

  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [isNewDraft, setIsNewDraft] = useState(false)
  const [draftQuestion, setDraftQuestion] = useState('')
  const [draftAnswer, setDraftAnswer] = useState('')
  const [editError, setEditError] = useState<QuestionValidationError | null>(
    null
  )
  const [removedIndex, setRemovedIndex] = useState<number | null>(null)
  const [message, setMessage] = useState('')

  const commitPendingRemoval = useCallback((): number => {
    if (removedIndex === null) return -1

    handleRemove(removedIndex)
    setRemovedIndex(null)

    return removedIndex
  }, [removedIndex, handleRemove])

  const ensureNotEditing = useCallback((): boolean => {
    if (editingIndex === null) return true

    setEditError({
      field: 'question',
      message: 'Guarda o cancela este cambio primero.',
    })

    return false
  }, [editingIndex])

  const handleStartEdit = useCallback(
    (index: number) => {
      if (!ensureNotEditing()) return

      setMessage('')
      const flushed = commitPendingRemoval()
      const targetIndex = flushed !== -1 && index > flushed ? index - 1 : index
      const item = questions[index]

      setEditingIndex(targetIndex)
      setIsNewDraft(false)
      setDraftQuestion(item?.label ?? '')
      setDraftAnswer(item?.answer ?? '')
      setEditError(null)
    },
    [ensureNotEditing, commitPendingRemoval, questions]
  )

  const handleAddNew = useCallback(() => {
    if (!ensureNotEditing()) return

    setMessage('')
    const flushed = commitPendingRemoval()
    const nextIndex = flushed !== -1 ? questions.length - 1 : questions.length

    handleAdd({ label: '', answer: '' })
    setEditingIndex(nextIndex)
    setIsNewDraft(true)
    setDraftQuestion('')
    setDraftAnswer('')
    setEditError(null)
  }, [ensureNotEditing, commitPendingRemoval, handleAdd, questions.length])

  const handleSaveEdit = useCallback(() => {
    if (editingIndex === null) return

    const label = draftQuestion.trim()
    const answer = draftAnswer.trim()
    const normalized = normalizeWord(answer)

    let error: QuestionValidationError | null = null

    if (!label) {
      error = { field: 'question', message: 'Escribe la pregunta.' }
    } else if (!answer) {
      error = { field: 'answer', message: 'Escribe la respuesta.' }
    } else if (!ANSWER_PATTERN.test(answer)) {
      error = {
        field: 'answer',
        message: 'Usa solo letras, sin espacios ni caracteres especiales.',
      }
    } else if (normalized.length < 2) {
      error = {
        field: 'answer',
        message: 'La respuesta necesita al menos 2 letras.',
      }
    } else if (normalized.length > maxWordLength) {
      error = {
        field: 'answer',
        message: `Tiene ${normalized.length} letras y el tablero admite ${maxWordLength}.`,
      }
    } else if (
      questions.some(
        (item, idx) =>
          idx !== editingIndex &&
          idx !== removedIndex &&
          normalizeWord(item.answer.trim()) === normalized
      )
    ) {
      error = {
        field: 'answer',
        message: 'Esa respuesta ya está en otra pregunta.',
      }
    }

    if (error) {
      setEditError(error)

      return
    }

    onUpdateQuestion(editingIndex, { label, answer })
    setEditingIndex(null)
    setIsNewDraft(false)
    setEditError(null)
    setMessage('Pregunta guardada.')
  }, [
    editingIndex,
    draftQuestion,
    draftAnswer,
    maxWordLength,
    questions,
    removedIndex,
    onUpdateQuestion,
  ])

  const handleCancelEdit = useCallback(() => {
    if (editingIndex !== null && isNewDraft) handleRemove(editingIndex)

    setEditingIndex(null)
    setIsNewDraft(false)
    setEditError(null)
    setMessage('')
  }, [editingIndex, isNewDraft, handleRemove])

  const handleMarkRemoved = useCallback(
    (index: number) => {
      if (!ensureNotEditing()) return

      const flushed = commitPendingRemoval()
      const targetIndex = flushed !== -1 && index > flushed ? index - 1 : index

      setRemovedIndex(targetIndex)
      setMessage('')
    },
    [ensureNotEditing, commitPendingRemoval]
  )

  const handleUndo = useCallback(() => {
    setRemovedIndex(null)
    setMessage('')
  }, [])

  const handleContinue = useCallback(() => {
    if (!ensureNotEditing()) return

    const flushed = commitPendingRemoval()
    const activeCount = questions.length - (flushed !== -1 ? 1 : 0)

    if (activeCount <= 0) {
      setMessage('Agrega al menos una pregunta para continuar.')

      return
    }

    setMessage('')
    handleNext()
  }, [ensureNotEditing, commitPendingRemoval, questions.length, handleNext])

  const activeCount = questions.filter(
    (_, idx) => idx !== removedIndex && !(idx === editingIndex && isNewDraft)
  ).length

  return (
    <div className="mx-auto w-full max-w-[960px] pb-10 text-center">
      <CategorySection
        categories={categories}
        updateCategory={updateCategory}
      />

      <section>
        <h2 className="text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
          {activeCount} {activeCount === 1 ? 'pregunta' : 'preguntas'}
        </h2>
        <p className="mx-auto mb-5 mt-2 max-w-[52ch] text-balance text-default-600">
          Las escribió la IA. Revisa que cada respuesta sea correcta y cambia lo
          que quieras.
        </p>

        <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {questions.map((field, index) => (
            <QuestionItem
              key={`${index}-${field.label}-${field.answer}`}
              answer={field.answer}
              answerError={errors.questions?.[index]?.answer?.message}
              draftAnswer={draftAnswer}
              draftQuestion={draftQuestion}
              editError={editingIndex === index ? editError : null}
              index={index}
              isEditing={editingIndex === index}
              isRemoved={removedIndex === index}
              question={field.label}
              questionError={errors.questions?.[index]?.label?.message}
              onCancelEdit={handleCancelEdit}
              onDraftAnswerChange={(value) => {
                setDraftAnswer(value)
                if (editError) setEditError(null)
              }}
              onDraftQuestionChange={(value) => {
                setDraftQuestion(value)
                if (editError) setEditError(null)
              }}
              onRemove={() => handleMarkRemoved(index)}
              onSaveEdit={handleSaveEdit}
              onStartEdit={() => handleStartEdit(index)}
              onUndo={handleUndo}
            />
          ))}
          <li className="flex min-h-[190px] rounded-[18px] border-2 border-dashed border-divider bg-transparent">
            <Button
              className="h-full w-full flex-col gap-2 rounded-2xl bg-transparent text-[15px] font-bold text-primary hover:bg-primary-100 hover:text-primary-700 dark:hover:bg-primary/20 dark:hover:text-primary-300"
              variant="light"
              onPress={handleAddNew}
            >
              <Plus aria-hidden="true" size={24} />
              Agregar pregunta
            </Button>
          </li>
        </ul>
      </section>

      <div className="mt-9 flex flex-wrap justify-center gap-2.5">
        <Button
          className="h-[50px] bg-primary-100 px-[30px] text-base font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300"
          radius="md"
          size="lg"
          variant="flat"
          onPress={handleBack}
        >
          Volver
        </Button>
        <Button
          className="h-[50px] px-[30px] text-base font-bold"
          color="primary"
          radius="md"
          size="lg"
          onPress={handleContinue}
        >
          Continuar
        </Button>
      </div>
      <p
        aria-atomic="true"
        aria-live="polite"
        className="mt-3 min-h-[21px] text-sm text-default-600"
      >
        {message}
      </p>
    </div>
  )
}
