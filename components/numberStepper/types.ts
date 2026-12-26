export interface NumberStepperProps {
  label: string
  value: number
  min: number
  max: number
  helperText?: string
  errorMessage?: string
  isDisabled?: boolean
  decreaseLabel: string
  increaseLabel: string
  onChange: (value: number) => void
}
