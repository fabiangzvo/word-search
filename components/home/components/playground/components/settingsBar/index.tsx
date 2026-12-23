'use client'

import { useEffect, useId, useState, type JSX } from 'react'

import SegmentedControl from '@components/segmentedControl'
import SizeField from '@components/sizeField'
import { DIFFICULTY_OPTIONS, SIZE_ERROR } from '@components/home/constants'
import { parseBoardSize } from '@utils/wordGrid'

import type { SettingsBarProps } from './types'

export default function SettingsBar(props: SettingsBarProps): JSX.Element {
  const { difficulty, cols, rows, onDifficultyChange, onSizeChange } = props

  const errorId = useId()
  const [colsDraft, setColsDraft] = useState(String(cols))
  const [rowsDraft, setRowsDraft] = useState(String(rows))
  const [error, setError] = useState('')

  // The board may be enlarged to fit custom words, so mirror its real size in the inputs.
  useEffect(() => {
    setColsDraft(String(cols))
    setRowsDraft(String(rows))
    setError('')
  }, [cols, rows])

  const commitSize = (): void => {
    const nextCols = parseBoardSize(colsDraft)
    const nextRows = parseBoardSize(rowsDraft)

    if (!nextCols || !nextRows) return setError(SIZE_ERROR)

    setError('')

    if (nextCols !== cols || nextRows !== rows) onSizeChange(nextCols, nextRows)
  }

  const clearError = (): void => setError('')

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3.5">
        <SegmentedControl
          label="Nivel"
          options={DIFFICULTY_OPTIONS}
          value={difficulty}
          onChange={onDifficultyChange}
        />
        <SizeField
          colsValue={colsDraft}
          describedBy={errorId}
          label="Tamaño"
          rowsValue={rowsDraft}
          onColsChange={(value) => {
            clearError()
            setColsDraft(value)
          }}
          onCommit={commitSize}
          onRowsChange={(value) => {
            clearError()
            setRowsDraft(value)
          }}
        />
      </div>
      <p
        aria-atomic="true"
        aria-live="polite"
        className="mt-2 text-base font-medium text-danger empty:mt-0"
        id={errorId}
      >
        {error}
      </p>
    </div>
  )
}
