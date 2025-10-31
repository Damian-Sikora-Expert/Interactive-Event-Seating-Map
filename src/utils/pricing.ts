/**
 * Utility functions for price formatting and calculations
 */

import { PRICE_TIER_MAP } from '../store/useSeatingStore'

/**
 * Format price in cents to dollar string
 */
export const formatPrice = (cents: number): string => {
  const dollars = cents / 100
  return `$${dollars.toFixed(2)}`
}

/**
 * Get price for a price tier
 */
export const getPriceForTier = (tier: number): number => {
  return PRICE_TIER_MAP[tier] || 0
}

/**
 * Get formatted price for a price tier
 */
export const getFormattedPriceForTier = (tier: number): string => {
  return formatPrice(getPriceForTier(tier))
}

