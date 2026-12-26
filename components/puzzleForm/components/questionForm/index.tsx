'use client'

import { useEffect, useId, useRef, type JSX } from 'react'
import { Button } from '@heroui/button'
import { Input, Textarea } from '@heroui/input'

import { type QuestionFormProps } from './types'

export function QuestionForm(props: QuestionFormProps): JSX.Element {
  const {
    question,
    answer,
    error,
    onQuestionChange,
    onAnswerChange,
    onSave,
    onCancel,
  } = props

  const errorId = useId()
  const questionRef = useRef<HTMLTextAreaElement>(null)
  const answerRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    questionRef.current?.focus()
  }, [])

  useEffect(() => {
    if (error?.field === 'question') questionRef.current?.focus()
    if (error?.field === 'answer') answerRef.current?.focus()
  }, [error])

  return (
    <div
      className="flex min-h-[190px] flex-col gap-2.5 rounded-[18px] border-2 border-primary bg-content1 p-4 text-left"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          onCancel()
        }
      }}
    >
      <Textarea
        ref={questionRef}
        aria-describedby={error ? errorId : undefined}
        classNames={{
          label: '!text-[13px] !font-semibold !text-foreground !pb-1',
          inputWrapper:
            'rounded-xl border-2 border-divider bg-content1 px-3 py-2 shadow-none data-[hover=true]:border-default-300 group-data-[focus=true]:border-primary',
          input: '!min-h-[68px] !text-center !text-[15px] !leading-[1.4]',
        }}
        isInvalid={error?.field === 'question'}
        label="Pregunta"
        labelPlacement="outside"
        placeholder="Escribe la pregunta"
        value={question}
        variant="bordered"
        onValueChange={onQuestionChange}
      />
      <Input
        ref={answerRef}
        aria-describedby={error ? errorId : undefined}
        autoComplete="off"
        classNames={{
          label: '!text-[13px] !font-semibold !text-foreground !pb-1',
          inputWrapper:
            'h-[42px] min-h-[42px] rounded-xl border-2 border-divider bg-content1 shadow-none data-[hover=true]:border-default-300 group-data-[focus=true]:border-primary',
          input: '!text-center !text-[15px] !font-bold',
        }}
        isInvalid={error?.field === 'answer'}
        label="Respuesta"
        labelPlacement="outside"
        placeholder="Escribe la respuesta"
        value={answer}
        variant="bordered"
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            onSave()
          }
        }}
        onValueChange={onAnswerChange}
      />
      {error && (
        <p
          aria-live="polite"
          className="m-0 text-center text-[13px] font-semibold text-danger"
          id={errorId}
        >
          {error.message}
        </p>
      )}
      <div className="mt-1 flex justify-center gap-2">
        <Button
          className="bg-primary-100 font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300"
          radius="md"
          variant="flat"
          onPress={onCancel}
        >
          Cancelar
        </Button>
        <Button
          className="font-bold"
          color="primary"
          radius="md"
          onPress={onSave}
        >
          Guardar
        </Button>
      </div>
    </div>
  )
}
