'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
} from 'react'
import { motion, stagger, useAnimate, useReducedMotion } from 'framer-motion'
import { twMerge } from 'tailwind-merge'

import type { GridPoint } from '@/types/wordGrid'
import { useBoardSelection } from '@hooks/useBoardSelection'
import {
  getBoardGeometry,
  getCapsule,
  getCellCenter,
} from '@utils/boardGeometry'

import ConfettiBurst from './components/confettiBurst'
import { BOARD_MESSAGES, WORD_COLORS, getWordColor } from './constants'
import type { BurstData, WordSearchBoardProps } from './types'

const ALL_COLORS = WORD_COLORS.map(({ fill }) => fill)
const LETTER_POP_MS = 400
const OVERSHOOT_EASE = [0.34, 1.56, 0.64, 1] as const
const WAVE_DURATION_S = 0.7
const MAX_WIDTH_PX = 620

type DelayOption = number | ((index: number, total: number) => number)

/** Interactive (or read-only) SVG word search board shared by the landing and the game. */
export default function WordSearchBoard(
  props: WordSearchBoardProps
): JSX.Element {
  const {
    letters,
    found,
    readOnly = false,
    disabled = false,
    celebrate = false,
    hint = null,
    className,
    boardClassName,
    onStart,
    onSubmit,
    onAnnounce,
  } = props

  const rows = letters.length
  const cols = letters[0]?.length ?? 0

  const geometry = useMemo(() => getBoardGeometry(cols, rows), [cols, rows])
  const svgRef = useRef<SVGSVGElement>(null)
  const burstId = useRef(0)
  const initialFoundCount = useRef(found.length)
  const previousFoundCount = useRef(found.length)
  const [scope, animate] = useAnimate<SVGGElement>()
  const reduceMotion = useReducedMotion()
  const [bursts, setBursts] = useState<BurstData[]>([])
  const [liveMessage, setLiveMessage] = useState('')

  const cellIndex = useCallback(
    ({ col, row }: GridPoint): number => row * cols + col,
    [cols]
  )

  const getLetterElements = useCallback(
    (points: GridPoint[]): SVGTextElement[] =>
      points
        .map((point) =>
          scope.current?.querySelector<SVGTextElement>(
            `[data-cell="${cellIndex(point)}"]`
          )
        )
        .filter((element): element is SVGTextElement => Boolean(element)),
    [scope, cellIndex]
  )

  const hop = useCallback(
    (points: GridPoint[], delay: DelayOption = 0) => {
      if (reduceMotion) return

      animate(
        getLetterElements(points),
        { y: [0, -geometry.cell * 0.3, 0], scale: [1, 1.2, 1] },
        { duration: 0.38, ease: 'easeOut', delay }
      )
    },
    [reduceMotion, animate, getLetterElements, geometry.cell]
  )

  const shake = useCallback(
    (points: GridPoint[]) => {
      if (reduceMotion) return

      animate(
        getLetterElements(points),
        { x: [0, -3, 3, 0] },
        { duration: 0.27, ease: 'easeOut' }
      )
    },
    [reduceMotion, animate, getLetterElements]
  )

  const addBurst = useCallback(
    (
      x: number,
      y: number,
      count: number,
      force: number,
      colors: readonly string[]
    ) => {
      if (reduceMotion) return

      burstId.current += 1
      setBursts((current) => [
        ...current,
        { id: burstId.current, x, y, count, force, colors },
      ])
    },
    [reduceMotion]
  )

  const removeBurst = useCallback(
    (id: number) =>
      setBursts((current) => current.filter((burst) => burst.id !== id)),
    []
  )

  const announce = useCallback(
    (message: string) =>
      onAnnounce ? onAnnounce(message) : setLiveMessage(message),
    [onAnnounce]
  )

  const handleSubmit = useCallback(
    (points: GridPoint[]) => {
      if (onSubmit?.(points) === false) shake(points)
    },
    [onSubmit, shake]
  )

  const noop = useCallback(() => undefined, [])

  const { selection, cursor, focusCell, handlers } = useBoardSelection({
    cols,
    rows,
    letters,
    geometry,
    svgRef,
    disabled,
    onStart: onStart ?? noop,
    onSubmit: handleSubmit,
    onAnnounce: announce,
  })

  // Celebrate words found since the last render (own or from other players).
  useEffect(() => {
    if (found.length > previousFoundCount.current) {
      found
        .slice(previousFoundCount.current)
        .forEach(({ points, colorIndex }) => {
          const end = getCellCenter(geometry, points[points.length - 1])

          addBurst(end.x, end.y, 14, 75, [getWordColor(colorIndex).fill])
          hop(points, stagger(0.055))
        })
    }

    previousFoundCount.current = found.length
  }, [found, geometry, addBurst, hop])

  useEffect(() => {
    if (!hint) return

    focusCell(hint.point)
    hop([hint.point])
  }, [hint, focusCell, hop])

  useEffect(() => {
    if (!celebrate) return

    const timeout = setTimeout(() => {
      const all = Array.from({ length: cols * rows }, (_, i) => ({
        col: i % cols,
        row: Math.floor(i / cols),
      }))

      hop(
        all,
        (i) =>
          (((i % cols) + Math.floor(i / cols)) * WAVE_DURATION_S) /
          (cols + rows)
      )
      addBurst(geometry.width / 2, geometry.height / 2, 90, 240, ALL_COLORS)
    }, 600)

    return () => clearTimeout(timeout)
  }, [celebrate, cols, rows, geometry, hop, addBurst])

  const selectedCells = useMemo(
    () => new Set(selection.map(cellIndex)),
    [selection, cellIndex]
  )

  const selectionCapsule =
    selection.length > 0
      ? getCapsule(geometry, selection[0], selection[selection.length - 1])
      : null

  const cursorCenter = cursor ? getCellCenter(geometry, cursor) : null
  const fontSize = (geometry.cell * 0.62).toFixed(1)

  return (
    <div
      className={twMerge('mx-auto w-full', className)}
      style={{
        maxWidth: Math.round((MAX_WIDTH_PX * geometry.width) / geometry.height),
      }}
    >
      <svg
        ref={svgRef}
        aria-label={
          readOnly ? BOARD_MESSAGES.ariaLabelReadOnly : BOARD_MESSAGES.ariaLabel
        }
        className={twMerge(
          'block h-auto w-full touch-none select-none overflow-visible rounded-3xl outline-none',
          !readOnly &&
            'cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-focus',
          boardClassName
        )}
        role={readOnly ? 'img' : 'application'}
        tabIndex={readOnly ? undefined : 0}
        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
        {...(readOnly ? {} : handlers)}
      >
        <rect
          className="fill-content1 stroke-default-200"
          height={geometry.height - 2}
          rx={22}
          strokeWidth={2}
          width={geometry.width - 2}
          x={1}
          y={1}
        />
        <g className="stroke-default-100" strokeWidth={1.5}>
          {Array.from({ length: cols - 1 }, (_, i) => (
            <line
              key={`c${i}`}
              x1={geometry.margin + (i + 1) * geometry.cell}
              x2={geometry.margin + (i + 1) * geometry.cell}
              y1={geometry.margin}
              y2={geometry.height - geometry.margin}
            />
          ))}
          {Array.from({ length: rows - 1 }, (_, i) => (
            <line
              key={`r${i}`}
              x1={geometry.margin}
              x2={geometry.width - geometry.margin}
              y1={geometry.margin + (i + 1) * geometry.cell}
              y2={geometry.margin + (i + 1) * geometry.cell}
            />
          ))}
        </g>
        <g className="pointer-events-none mix-blend-multiply dark:mix-blend-normal">
          {found.map(({ points, colorIndex }, i) => {
            const capsule = getCapsule(
              geometry,
              points[0],
              points[points.length - 1]
            )
            const animateIn = !reduceMotion && i >= initialFoundCount.current

            return (
              <g
                key={i}
                transform={`translate(${capsule.originX} ${capsule.originY}) rotate(${capsule.rotation})`}
              >
                <motion.g
                  animate={{ scaleX: 1 }}
                  initial={
                    animateIn
                      ? { scaleX: capsule.height / capsule.width }
                      : false
                  }
                  style={{ originX: 0, originY: 0.5 }}
                  transition={{ duration: 0.42, ease: 'easeOut' }}
                >
                  <rect
                    className={getWordColor(colorIndex).fill}
                    height={capsule.height}
                    rx={capsule.radius}
                    width={capsule.width}
                    x={-capsule.height / 2}
                    y={-capsule.height / 2}
                  />
                </motion.g>
              </g>
            )
          })}
        </g>
        {selectionCapsule && (
          <rect
            className="pointer-events-none fill-primary"
            height={selectionCapsule.height}
            rx={selectionCapsule.radius}
            transform={`rotate(${selectionCapsule.rotation} ${selectionCapsule.originX} ${selectionCapsule.originY})`}
            width={selectionCapsule.width}
            x={selectionCapsule.x}
            y={selectionCapsule.y}
          />
        )}
        {cursorCenter && (
          <circle
            className="pointer-events-none fill-none stroke-primary"
            cx={cursorCenter.x}
            cy={cursorCenter.y}
            r={geometry.cell * 0.42}
            strokeWidth={2.5}
          />
        )}
        <g ref={scope} className="pointer-events-none">
          {letters.map((line, row) =>
            line.map((letter, col) => {
              const index = cellIndex({ col, row })
              const { x, y } = getCellCenter(geometry, { col, row })

              return (
                <g key={index} transform={`translate(${x} ${y})`}>
                  <motion.text
                    animate={{ scale: 1 }}
                    className={twMerge(
                      'font-bold',
                      selectedCells.has(index)
                        ? 'fill-white'
                        : 'fill-foreground'
                    )}
                    data-cell={index}
                    dominantBaseline="central"
                    initial={reduceMotion ? false : { scale: 0 }}
                    style={{ fontSize: `${fontSize}px` }}
                    textAnchor="middle"
                    transition={{
                      duration: LETTER_POP_MS / 1000,
                      delay: ((col + row) * 0.4) / (cols + rows),
                      ease: OVERSHOOT_EASE,
                    }}
                  >
                    {letter}
                  </motion.text>
                </g>
              )
            })
          )}
        </g>
        {bursts.map((burst) => (
          <ConfettiBurst key={burst.id} {...burst} onDone={removeBurst} />
        ))}
      </svg>
      {!readOnly && !onAnnounce && (
        <p aria-atomic="true" aria-live="polite" className="sr-only">
          {liveMessage}
        </p>
      )}
    </div>
  )
}
