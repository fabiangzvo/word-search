import type { QuestionValidationError } from '../questionItem/types'

export interface QuestionFormProps {
  question: string
  answer: string
  error: QuestionValidationError | null
  onQuestionChange: (value: string) => void
  onAnswerChange: (value: string) => void
  onSave: () => void
  onCancel: () => void
}
