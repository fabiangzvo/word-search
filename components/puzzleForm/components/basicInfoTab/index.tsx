import { type JSX, useState, useCallback } from 'react'
import { Alert } from '@heroui/alert'
import { Button } from '@heroui/button'
import { Input, Textarea } from '@heroui/input'
import { Sparkles } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

import LevelPreview from '@components/home/components/levelShowcase/components/levelPreview'
import { LEVEL_PREVIEWS } from '@components/home/constants'
import NumberStepper from '@components/numberStepper'
import { DifficultEnum, type Difficult } from '@/types/puzzle'

import { BasicInfoTabProps } from './types'

const DIFFICULTY_SHORT_LABELS: Record<Difficult, string> = {
  easy: 'Horizontal y vertical',
  medium: 'También en diagonal',
  hard: 'También al revés',
}

export function BasicInfoTab(props: BasicInfoTabProps): JSX.Element {
  const { errors, onCreateQuestions, register, setValue, values } = props

  const [isLoading, setIsLoading] = useState(false)

  const handleCreateQuestions = useCallback(async () => {
    setIsLoading(true)

    await onCreateQuestions()

    setIsLoading(false)
  }, [onCreateQuestions])

  const difficultError =
    errors.difficult?.type !== 'invalid_enum_value'
      ? errors.difficult?.message
      : 'Debe seleccionar una opción.'

  return (
    <div className="mx-auto w-full max-w-[616px] pb-11 text-center">
      <div className="mb-[26px]">
        <Input
          autoComplete="off"
          classNames={{
            label:
              '!text-base !font-bold !text-foreground !text-center w-full !pb-2',
            inputWrapper:
              'h-[50px] rounded-[14px] border-2 border-divider bg-content1 shadow-none data-[hover=true]:border-default-300 group-data-[focus=true]:border-primary',
            input: '!text-center !text-base placeholder:!text-default-500',
            errorMessage: '!text-center !text-[13px] !font-semibold',
          }}
          errorMessage={errors.title?.message}
          isDisabled={isLoading}
          isInvalid={Boolean(errors.title?.message)}
          label="Título"
          labelPlacement="outside"
          placeholder="Animales del Amazonas"
          variant="bordered"
          {...register('title', {
            required: 'Este campo es requerido.',
          })}
        />
      </div>

      <div className="mb-[26px]">
        <Textarea
          classNames={{
            label:
              '!text-base !font-bold !text-foreground !text-center w-full !pb-2',
            inputWrapper:
              'rounded-[14px] border-2 border-divider bg-content1 px-[18px] py-3.5 shadow-none data-[hover=true]:border-default-300 group-data-[focus=true]:border-primary',
            input:
              '!min-h-[88px] !text-center !text-base !leading-[1.45] placeholder:!text-default-500',
            errorMessage: '!text-center !text-[13px] !font-semibold',
          }}
          errorMessage={errors.prompt?.message}
          isDisabled={isLoading}
          isInvalid={Boolean(errors.prompt?.message)}
          label="¿De qué trata?"
          labelPlacement="outside"
          placeholder="Animales que viven en la selva amazónica, para niños de primaria"
          variant="bordered"
          {...register('prompt')}
        />
        <Alert
          hideIconWrapper
          classNames={{
            base: 'mt-3 items-center rounded-[14px] bg-primary-50 px-4 py-3 text-left dark:bg-primary/15',
            description:
              'text-sm leading-snug text-primary-700 dark:text-primary-200',
            iconWrapper: 'me-2.5',
          }}
          color="primary"
          description="La IA escribe las preguntas y respuestas con este contexto. Podrás editarlas en el siguiente paso."
          icon={
            <Sparkles
              aria-hidden="true"
              className="shrink-0 text-primary-700 dark:text-primary-300"
              size={18}
            />
          }
          variant="flat"
        />
      </div>

      <fieldset className="m-0 mb-[26px] min-w-0 border-0 p-0">
        <legend className="mb-2 block w-full p-0 text-center text-base font-bold text-foreground">
          Dificultad
        </legend>
        <div className="grid grid-cols-3 gap-3 max-[480px]:gap-2">
          {LEVEL_PREVIEWS.map(({ difficulty, words }) => {
            const checked = values.difficult === difficulty

            return (
              <label
                key={difficulty}
                className={twMerge(
                  'relative block cursor-pointer rounded-[18px] border-2 px-2 pb-3.5 pt-3 transition-colors',
                  'has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                  checked
                    ? 'border-primary bg-primary-50 dark:bg-primary/15'
                    : 'border-divider bg-content1 hover:border-default-300',
                  isLoading && 'pointer-events-none opacity-60'
                )}
              >
                <input
                  checked={checked}
                  className="sr-only"
                  disabled={isLoading}
                  name="difficult"
                  type="radio"
                  value={difficulty}
                  onChange={() =>
                    setValue('difficult', difficulty, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                />
                <LevelPreview
                  className="mx-auto mb-2 max-w-[120px]"
                  showFrame={false}
                  words={words}
                />
                <strong className="block text-[17px] font-extrabold tracking-[-0.02em] text-foreground">
                  {DifficultEnum[difficulty]}
                </strong>
                <small className="block text-[13px] leading-[1.3] text-default-600">
                  {DIFFICULTY_SHORT_LABELS[difficulty]}
                </small>
              </label>
            )
          })}
        </div>
        {difficultError && (
          <p
            aria-live="polite"
            className="mt-1.5 text-[13px] font-semibold text-danger"
          >
            {difficultError}
          </p>
        )}
      </fieldset>

      <div className="mb-[26px] grid grid-cols-2 gap-3 max-[480px]:grid-cols-1 max-[480px]:gap-[22px]">
        <NumberStepper
          decreaseLabel="Quitar una pregunta"
          errorMessage={errors.numberOfQuestions?.message}
          helperText="Mínimo 1"
          increaseLabel="Agregar una pregunta"
          isDisabled={isLoading}
          label="Preguntas"
          max={20}
          min={1}
          value={values.numberOfQuestions}
          onChange={(next) =>
            setValue('numberOfQuestions', next, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
        />
        <NumberStepper
          decreaseLabel="Quitar una columna"
          errorMessage={errors.numberOfRows?.message}
          helperText="Mínimo 15"
          increaseLabel="Agregar una columna"
          isDisabled={isLoading}
          label="Columnas"
          max={27}
          min={15}
          value={values.numberOfRows}
          onChange={(next) =>
            setValue('numberOfRows', next, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
        />
      </div>

      <Button
        className="h-[50px] px-8 text-base font-bold"
        color="primary"
        isLoading={isLoading}
        radius="md"
        size="lg"
        onPress={handleCreateQuestions}
      >
        Generar preguntas
      </Button>
    </div>
  )
}
