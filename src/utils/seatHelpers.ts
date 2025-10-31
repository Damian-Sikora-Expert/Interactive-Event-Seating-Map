/**
 * Helper functions for seat operations
 */

import type { Venue, SeatWithContext, Seat } from '../types/venue'

/**
 * Flatten all seats from venue with context
 */
export const getAllSeatsWithContext = (venue: Venue): SeatWithContext[] => {
  const seats: SeatWithContext[] = []

  venue.sections.forEach((section) => {
    section.rows.forEach((row) => {
      row.seats.forEach((seat) => {
        seats.push({
          ...seat,
          sectionId: section.id,
          sectionLabel: section.label,
          rowIndex: row.index,
        })
      })
    })
  })

  return seats
}

/**
 * Check if a seat can be selected
 */
export const canSelectSeat = (seat: Seat): boolean => {
  return seat.status === 'available'
}

/**
 * Get seat color based on status and price tier
 */
export const getSeatColor = (
  seat: Seat,
  isSelected: boolean,
  showHeatMap: boolean,
  isDarkMode: boolean
): string => {
  if (isSelected) {
    return isDarkMode ? '#60a5fa' : '#3b82f6'
  }

  if (showHeatMap && seat.status === 'available') {
    // Heat map colors based on price tier
    const heatMapColors: Record<number, string> = {
      1: isDarkMode ? '#dc2626' : '#ef4444', // Red (expensive)
      2: isDarkMode ? '#eab308' : '#facc15', // Yellow (medium)
      3: isDarkMode ? '#10b981' : '#22c55e', // Green (cheap)
    }
    return heatMapColors[seat.priceTier] || (isDarkMode ? '#6b7280' : '#9ca3af')
  }

  // Status-based colors
  switch (seat.status) {
    case 'available':
      return isDarkMode ? '#22c55e' : '#10b981'
    case 'reserved':
      return isDarkMode ? '#f59e0b' : '#fbbf24'
    case 'sold':
      return isDarkMode ? '#4b5563' : '#6b7280'
    case 'held':
      return isDarkMode ? '#8b5cf6' : '#a855f7'
    default:
      return isDarkMode ? '#6b7280' : '#9ca3af'
  }
}

/**
 * Find adjacent seats in a row
 */
export const findAdjacentSeats = (
  venue: Venue,
  count: number
): SeatWithContext[][] => {
  const results: SeatWithContext[][] = []

  venue.sections.forEach((section) => {
    section.rows.forEach((row) => {
      const availableSeats = row.seats.filter((seat) => seat.status === 'available')
      
      // Find consecutive sequences
      for (let i = 0; i <= availableSeats.length - count; i++) {
        const sequence = availableSeats.slice(i, i + count)
        const isConsecutive = sequence.every((seat, idx) => {
          if (idx === 0) return true
          return seat.col === sequence[idx - 1].col + 1
        })

        if (isConsecutive) {
          const seatsWithContext = sequence.map((seat) => ({
            ...seat,
            sectionId: section.id,
            sectionLabel: section.label,
            rowIndex: row.index,
          }))
          results.push(seatsWithContext)
        }
      }
    })
  })

  return results
}

