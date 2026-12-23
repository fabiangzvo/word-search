'use client'

import { useEffect, useMemo, type JSX } from 'react'
import { motion } from 'framer-motion'

import { pickRandom } from '@utils/random'

import type { ConfettiBurstProps } from './types'

const LIFETIME_MS = 1600

/** SVG confetti burst. Meant to be rendered inside the board `<svg>`. */
export default function ConfettiBurst(props: ConfettiBurstProps): JSX.Element {
  const { id: burstId, x, y, count, force, colors, onDone } = props

  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, id) => {
        const angle = Math.random() * Math.PI * 2
        const distance = force * (0.4 + Math.random() * 0.6)

        return {
          id,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance,
          duration: 0.9 + Math.random() * 0.5,
          round: id % 2 === 1,
          color: pickRandom(colors),
        }
      }),
    [count, force, colors]
  )

  useEffect(() => {
    const timeout = setTimeout(() => onDone(burstId), LIFETIME_MS)

    return () => clearTimeout(timeout)
  }, [burstId, onDone])

  return (
    <g className="pointer-events-none" transform={`translate(${x} ${y})`}>
      {pieces.map(({ id, dx, dy, duration, round, color }) => (
        <motion.g
          key={id}
          animate={{
            x: [0, dx, dx * 1.1],
            y: [0, dy - 20, dy + 30],
            scale: [0.4, 1, 1],
            rotate: [0, 200, 380],
            opacity: [1, 1, 0],
          }}
          initial={{ x: 0, y: 0, scale: 0.4, rotate: 0, opacity: 1 }}
          transition={{ duration, times: [0, 0.6, 1], ease: 'easeOut' }}
        >
          <rect
            className={color}
            height={round ? 8 : 5}
            rx={round ? 4 : 1.5}
            width={8}
            x={-4}
            y={-4}
          />
        </motion.g>
      ))}
    </g>
  )
}
