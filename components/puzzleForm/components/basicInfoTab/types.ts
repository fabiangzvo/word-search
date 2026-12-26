import { FieldErrors, UseFormRegister, UseFormSetValue } from 'react-hook-form'

import { FormCreatePuzzleType } from '@lib/schemas/puzzle'

export interface BasicInfoTabProps {
  errors: FieldErrors<FormCreatePuzzleType>
  register: UseFormRegister<FormCreatePuzzleType>
  setValue: UseFormSetValue<FormCreatePuzzleType>
  values: Pick<
    FormCreatePuzzleType,
    'difficult' | 'numberOfQuestions' | 'numberOfRows'
  >
  onCreateQuestions: () => Promise<void>
}
