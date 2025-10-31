/**
 * Unit tests for pricing utilities
 */

import { describe, it, expect } from 'vitest'
import { formatPrice, getPriceForTier, getFormattedPriceForTier } from '../pricing'

describe('Pricing Utilities', () => {
  describe('formatPrice', () => {
    it('should format cents to dollar string', () => {
      expect(formatPrice(15000)).toBe('$150.00')
      expect(formatPrice(10000)).toBe('$100.00')
      expect(formatPrice(5000)).toBe('$50.00')
      expect(formatPrice(0)).toBe('$0.00')
    })

    it('should handle decimal cents', () => {
      expect(formatPrice(12345)).toBe('$123.45')
      expect(formatPrice(99)).toBe('$0.99')
    })
  })

  describe('getPriceForTier', () => {
    it('should return correct price for each tier', () => {
      expect(getPriceForTier(1)).toBe(15000)
      expect(getPriceForTier(2)).toBe(10000)
      expect(getPriceForTier(3)).toBe(5000)
    })

    it('should return 0 for unknown tier', () => {
      expect(getPriceForTier(999)).toBe(0)
    })
  })

  describe('getFormattedPriceForTier', () => {
    it('should return formatted price for tier', () => {
      expect(getFormattedPriceForTier(1)).toBe('$150.00')
      expect(getFormattedPriceForTier(2)).toBe('$100.00')
      expect(getFormattedPriceForTier(3)).toBe('$50.00')
    })
  })
})

