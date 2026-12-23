/** Smoothly scrolls to an element by id, honoring `prefers-reduced-motion`. */
export function scrollToId(id: string): void {
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  document.getElementById(id)?.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  })
}
