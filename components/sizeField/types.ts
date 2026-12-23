export interface SizeFieldProps {
  label: string
  colsValue: string
  rowsValue: string
  onColsChange: (value: string) => void
  onRowsChange: (value: string) => void
  /** Called when the user finishes editing (blur or Enter). */
  onCommit?: () => void
  /** Id of the element that describes/validates the field (error message). */
  describedBy?: string
  className?: string
  labelClassName?: string
}
