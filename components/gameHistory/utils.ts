export function formatDurationMs(durationMs: number | null): string {
  if (durationMs === null || durationMs < 0) return '—'

  const totalSeconds = Math.floor(durationMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatTotalTime(durationMs: number): string {
  if (durationMs <= 0) return '0m'

  const totalMinutes = Math.floor(durationMs / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours > 0) return `${hours}h ${minutes}m`
  if (totalMinutes > 0) return `${totalMinutes}m`

  const seconds = Math.floor(durationMs / 1000)

  return `${seconds}s`
}
