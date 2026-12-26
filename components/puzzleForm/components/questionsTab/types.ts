import {
  FieldErrors,
  UseFieldArrayAppend,
  UseFieldArrayRemove,
} from 'react-hook-form'

import { FormCreatePuzzleType } from '@lib/schemas/puzzle'

export interface QuestionsTabProps {
  questions: FormCreatePuzzleType['questions']
  errors: FieldErrors<FormCreatePuzzleType>
  categories: FormCreatePuzzleType['categories']
  maxWordLength: number
  handleAdd: UseFieldArrayAppend<FormCreatePuzzleType['questions']>
  handleRemove: UseFieldArrayRemove
  onUpdateQuestion: (
    index: number,
    value: FormCreatePuzzleType['questions'][number]
  ) => void
  handleNext: () => void
  handleBack: () => void
  updateCategory: (categories: string[]) => void
}
