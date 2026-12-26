export interface QuestionValidationError {
  field: 'question' | 'answer'
  message: string
}

export interface QuestionItemProps {
  index: number
  question: string
  answer: string
  isEditing: boolean
  isRemoved: boolean
  questionError?: string
  answerError?: string
  draftQuestion: string
  draftAnswer: string
  editError: QuestionValidationError | null
  onStartEdit: () => void
  onDraftQuestionChange: (value: string) => void
  onDraftAnswerChange: (value: string) => void
  onSaveEdit: () => void
  onCancelEdit: () => void
  onRemove: () => void
  onUndo: () => void
}
