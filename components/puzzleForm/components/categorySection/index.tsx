'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type JSX,
  type KeyboardEvent,
} from 'react'
import { Button } from '@heroui/button'
import { Input } from '@heroui/input'
import { Plus, X } from 'lucide-react'

import { normalizeWord } from '@utils/wordGrid'

import { CategorySectionProps } from './types'

const normalizeCategory = (value: string): string =>
  normalizeWord(value).replace(/\s+/g, '')

export function CategorySection({
  categories,
  updateCategory,
}: CategorySectionProps): JSX.Element {
  const [isAdding, setIsAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isAdding) inputRef.current?.focus()
  }, [isAdding])

  const handleRemove = useCallback(
    (index: number) => {
      updateCategory?.(categories.filter((_, i) => i !== index))
    },
    [categories, updateCategory]
  )

  const handleAdd = useCallback(() => {
    const trimmed = draft.trim()

    if (trimmed.length < 3) {
      setError('La categoría necesita al menos 3 caracteres.')
      inputRef.current?.focus()

      return
    }

    const exists = categories.some(
      (item) => normalizeCategory(item) === normalizeCategory(trimmed)
    )

    if (!exists) updateCategory?.([...categories, trimmed])

    setDraft('')
    setError('')
    setIsAdding(false)
  }, [categories, draft, updateCategory])

  const handleCancel = useCallback(() => {
    setDraft('')
    setError('')
    setIsAdding(false)
  }, [])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault()
        event.stopPropagation()
        handleAdd()
      } else if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        handleCancel()
      }
    },
    [handleAdd, handleCancel]
  )

  return (
    <section className="mb-11">
      <h2 className="text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
        Categorías
      </h2>
      <ul
        aria-label="Categorías"
        className="m-0 mt-4 flex list-none flex-wrap justify-center gap-2 p-0"
      >
        {categories.map((category, index) => (
          <li
            key={`${category}-${index}`}
            className="flex h-[42px] max-w-full items-center rounded-[14px] border-2 border-divider bg-content1 pl-3.5 pr-1 text-sm text-foreground"
          >
            <span className="truncate">{category}</span>
            <Button
              isIconOnly
              aria-label={`Quitar ${category}`}
              className="h-[34px] w-[34px] min-w-[34px] rounded-[10px] text-default-500 data-[hover=true]:bg-primary-100 data-[hover=true]:text-primary-700 dark:data-[hover=true]:bg-primary/20 dark:data-[hover=true]:text-primary-300"
              variant="light"
              onPress={() => handleRemove(index)}
            >
              <X aria-hidden="true" size={16} />
            </Button>
          </li>
        ))}
        <li className="flex items-center">
          {isAdding ? (
            <div className="flex items-center gap-1.5">
              <Input
                ref={inputRef}
                aria-label="Nueva categoría"
                className="w-[170px]"
                classNames={{
                  inputWrapper:
                    'h-[42px] min-h-[42px] rounded-xl border-2 border-divider bg-content1 shadow-none data-[hover=true]:border-default-300 group-data-[focus=true]:border-primary',
                  input: '!text-center !text-sm',
                }}
                isInvalid={Boolean(error)}
                placeholder="Nueva categoría"
                value={draft}
                variant="bordered"
                onKeyDown={handleKeyDown}
                onValueChange={(value) => {
                  setDraft(value)
                  if (error) setError('')
                }}
              />
              <Button
                className="h-[42px] px-4 font-bold"
                color="primary"
                radius="md"
                type="button"
                onPress={handleAdd}
              >
                Agregar
              </Button>
            </div>
          ) : (
            <Button
              className="h-[42px] bg-primary-100 px-4 text-sm font-bold text-primary-700 hover:bg-primary-200 dark:bg-primary/20 dark:text-primary-300"
              radius="md"
              startContent={<Plus aria-hidden="true" size={17} />}
              variant="flat"
              onPress={() => setIsAdding(true)}
            >
              Agregar categoría
            </Button>
          )}
        </li>
      </ul>
      {error && (
        <p
          aria-live="polite"
          className="mt-2 text-[13px] font-semibold text-danger"
        >
          {error}
        </p>
      )}
    </section>
  )
}
