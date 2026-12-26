export interface ConfettiBurstProps {
  id: number
  x: number
  y: number
  count: number
  /** Maximum distance (in viewBox units) the pieces travel. */
  force: number
  /** SVG `fill-*` classes to pick the pieces' colors from. */
  colors: readonly string[]
  onDone: (id: number) => void
}
