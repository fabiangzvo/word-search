'use client'

import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react'

import type { BoardGeometry, GridPoint } from '@/types/wordGrid'
import { BOARD_MESSAGES } from '@components/wordSearchBoard/constants'
import { getCellAt } from '@utils/boardGeometry'
import { getLinePoints, isInsideBoard, isSamePoint } from '@utils/wordGrid'

const ARROW_STEPS: Record<string, readonly [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
}

const TAP_MOVE_THRESHOLD_PX = 8

export interface UseBoardSelectionOptions {
  cols: number
  rows: number
  letters: string[][]
  geometry: BoardGeometry
  svgRef: RefObject<SVGSVGElement | null>
  disabled?: boolean
  /** When true, dragging scrolls the parent container and selection uses tap-tap only. */
  tapOnly?: boolean
  onStart: () => void
  onSubmit: (points: GridPoint[]) => void
  onAnnounce: (message: string) => void
}

/**
 * Pointer (drag or tap-tap) and keyboard selection of a straight line of cells.
 * It only tracks the selection; deciding if it is a word is up to `onSubmit`.
 */
export function useBoardSelection(options: UseBoardSelectionOptions) {
  const {
    cols,
    rows,
    letters,
    geometry,
    svgRef,
    disabled = false,
    tapOnly = false,
    onStart,
    onSubmit,
    onAnnounce,
  } = options

  const [selection, setSelection] = useState<GridPoint[]>([])
  const [cursor, setCursor] = useState<GridPoint | null>(null)

  // Refs mirror the state so consecutive events (pointermove, fast key presses) never read stale values.
  const anchor = useRef<GridPoint | null>(null)
  const cursorRef = useRef<GridPoint>({ col: 0, row: 0 })
  const dragging = useRef(false)
  const moved = useRef(false)
  const pendingTap = useRef<{ x: number; y: number; point: GridPoint } | null>(
    null
  )

  const clear = useCallback(() => {
    anchor.current = null
    setSelection([])
  }, [])

  const begin = useCallback(
    (point: GridPoint) => {
      onStart()
      anchor.current = point
      setSelection([point])
    },
    [onStart]
  )

  const finish = useCallback(
    (end: GridPoint) => {
      if (!anchor.current) return

      const points = getLinePoints(anchor.current, end, cols, rows)

      clear()
      setCursor(null)
      onSubmit(points)
    },
    [cols, rows, clear, onSubmit]
  )

  const pointAt = useCallback(
    (event: PointerEvent<SVGSVGElement>, clamp = false): GridPoint | null => {
      const svg = svgRef.current
      const matrix = svg?.getScreenCTM()

      if (!svg || !matrix) return null

      const { x, y } = new DOMPoint(
        event.clientX,
        event.clientY
      ).matrixTransform(matrix.inverse())

      return getCellAt(geometry, x, y, cols, rows, clamp)
    },
    [svgRef, geometry, cols, rows]
  )

  const onPointerDown = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      const point = disabled ? null : pointAt(event)

      if (!point) return

      setCursor(null)

      if (tapOnly) {
        pendingTap.current = { x: event.clientX, y: event.clientY, point }

        return
      }

      if (anchor.current) return finish(point)

      dragging.current = true
      moved.current = false
      event.currentTarget.setPointerCapture(event.pointerId)
      begin(point)
    },
    [disabled, pointAt, tapOnly, finish, begin]
  )

  const onPointerMove = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      if (tapOnly) {
        if (!pendingTap.current) return

        const dx = event.clientX - pendingTap.current.x
        const dy = event.clientY - pendingTap.current.y

        if (Math.hypot(dx, dy) > TAP_MOVE_THRESHOLD_PX) {
          pendingTap.current = null
        }

        return
      }

      if (!dragging.current || !anchor.current) return

      const point = pointAt(event, true)

      if (!point) return
      if (!isSamePoint(point, anchor.current)) moved.current = true

      setSelection(getLinePoints(anchor.current, point, cols, rows))
    },
    [tapOnly, pointAt, cols, rows]
  )

  const onPointerUp = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      if (tapOnly) {
        const tap = pendingTap.current

        pendingTap.current = null
        if (!tap) return

        if (anchor.current) return finish(tap.point)

        begin(tap.point)
        onAnnounce(BOARD_MESSAGES.tapLastLetter)

        return
      }

      if (!dragging.current) return

      dragging.current = false

      if (!moved.current || !anchor.current)
        return onAnnounce(BOARD_MESSAGES.tapLastLetter)

      const point = pointAt(event, true)

      if (point) finish(point)
      else clear()
    },
    [tapOnly, pointAt, finish, begin, clear, onAnnounce]
  )

  const onPointerCancel = useCallback(() => {
    if (tapOnly) {
      pendingTap.current = null

      return
    }

    dragging.current = false
    clear()
  }, [tapOnly, clear])

  const onKeyDown = useCallback(
    (event: KeyboardEvent<SVGSVGElement>) => {
      const step = ARROW_STEPS[event.key]
      const letterAt = ({ col, row }: GridPoint): string => letters[row][col]

      if (step) {
        event.preventDefault()

        const next = {
          col: cursorRef.current.col + step[0],
          row: cursorRef.current.row + step[1],
        }

        if (isInsideBoard(next, cols, rows)) cursorRef.current = next

        setCursor(cursorRef.current)

        if (anchor.current)
          setSelection(
            getLinePoints(anchor.current, cursorRef.current, cols, rows)
          )

        return onAnnounce(BOARD_MESSAGES.cursorAt(letterAt(cursorRef.current)))
      }

      if (event.key === 'Escape') return clear()
      if (disabled || (event.key !== 'Enter' && event.key !== ' ')) return

      event.preventDefault()

      if (anchor.current) return finish(cursorRef.current)

      begin(cursorRef.current)
      onAnnounce(BOARD_MESSAGES.startedAt(letterAt(cursorRef.current)))
    },
    [cols, rows, letters, disabled, clear, finish, begin, onAnnounce]
  )

  /** Moves the keyboard cursor (and its visible ring) to a cell, e.g. for hints. */
  const focusCell = useCallback((point: GridPoint) => {
    cursorRef.current = point
    setCursor(point)
  }, [])

  const hideCursor = useCallback(() => setCursor(null), [])

  return {
    selection,
    cursor,
    focusCell,
    clearSelection: clear,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onKeyDown,
      onBlur: hideCursor,
    },
  }
}
