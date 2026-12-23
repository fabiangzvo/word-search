import type { BoardGeometry, Capsule, GridPoint } from '@/types/wordGrid'

export const BOARD_VIEW_WIDTH = 400
export const BOARD_MARGIN = 10
const CAPSULE_RATIO = 0.84

export function getBoardGeometry(cols: number, rows: number): BoardGeometry {
  const cell = (BOARD_VIEW_WIDTH - 2 * BOARD_MARGIN) / cols

  return {
    cell,
    width: BOARD_VIEW_WIDTH,
    height: 2 * BOARD_MARGIN + rows * cell,
    margin: BOARD_MARGIN,
  }
}

export function getCellCenter(
  geometry: BoardGeometry,
  point: GridPoint
): { x: number; y: number } {
  const { margin, cell } = geometry

  return {
    x: margin + (point.col + 0.5) * cell,
    y: margin + (point.row + 0.5) * cell,
  }
}

/** Cell under a viewBox position. With `clamp` positions outside snap to the nearest cell. */
export function getCellAt(
  geometry: BoardGeometry,
  x: number,
  y: number,
  cols: number,
  rows: number,
  clamp = false
): GridPoint | null {
  const col = Math.floor((x - geometry.margin) / geometry.cell)
  const row = Math.floor((y - geometry.margin) / geometry.cell)
  const inside = col >= 0 && row >= 0 && col < cols && row < rows

  if (inside) return { col, row }
  if (!clamp) return null

  return {
    col: Math.min(cols - 1, Math.max(0, col)),
    row: Math.min(rows - 1, Math.max(0, row)),
  }
}

/** Rounded rectangle (rotated) covering the cells from `from` to `to`. */
export function getCapsule(
  geometry: BoardGeometry,
  from: GridPoint,
  to: GridPoint
): Capsule {
  const height = geometry.cell * CAPSULE_RATIO
  const origin = getCellCenter(geometry, from)
  const deltaX = (to.col - from.col) * geometry.cell
  const deltaY = (to.row - from.row) * geometry.cell

  return {
    x: origin.x - height / 2,
    y: origin.y - height / 2,
    width: Math.hypot(deltaX, deltaY) + height,
    height,
    radius: height / 2,
    rotation: (Math.atan2(deltaY, deltaX) * 180) / Math.PI,
    originX: origin.x,
    originY: origin.y,
  }
}
