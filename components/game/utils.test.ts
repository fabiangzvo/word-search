import { describe, expect, it } from 'vitest'

import { getMaskedAnswer, getMaxHints } from './utils'

describe('getMaskedAnswer', () => {
  it('alternates visible and hidden letters for words of 3+ chars', () => {
    expect(getMaskedAnswer('cuatro')).toBe('C _ A _ R _')
    expect(getMaskedAnswer('sol')).toBe('S _ L')
    expect(getMaskedAnswer('ciclismo')).toBe('C _ C _ I _ M _')
  })

  it('shows only the first letter for 2-char words', () => {
    expect(getMaskedAnswer('ab')).toBe('A _')
  })

  it('keeps spacing between multi-word answers', () => {
    expect(getMaskedAnswer('san andres')).toBe('S _ N   A _ D _ E _')
  })
})

describe('getMaxHints', () => {
  it('returns at least 2 hints and scales with total questions', () => {
    expect(getMaxHints(3)).toBe(2)
    expect(getMaxHints(9)).toBe(3)
    expect(getMaxHints(10)).toBe(4)
    expect(getMaxHints(12)).toBe(4)
  })
})
