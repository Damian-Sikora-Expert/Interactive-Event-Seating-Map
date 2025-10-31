/**
 * Individual seat component (optimized for performance)
 * Uses React.memo to prevent unnecessary re-renders
 */

import { memo, useCallback, KeyboardEvent } from 'react'
import type { SeatWithContext } from '../types/venue'
import { useSeatingStore } from '../store/useSeatingStore'
import { getSeatColor, canSelectSeat } from '../utils/seatHelpers'
import { getFormattedPriceForTier } from '../utils/pricing'
import { analytics } from '../utils/analytics'

interface SeatProps {
  seat: SeatWithContext
  isSelected: boolean
  isFocused: boolean
}

const SeatComponent = ({ seat, isSelected, isFocused }: SeatProps) => {
  const { toggleSeatSelection, setFocusedSeat, showHeatMap, isDarkMode } =
    useSeatingStore()

  const handleClick = useCallback(() => {
    if (!canSelectSeat(seat)) return

    const wasSelected = isSelected
    const success = toggleSeatSelection(seat)
    
    if (success) {
      analytics.trackSeatSelection(seat.id, wasSelected ? 'deselect' : 'select')
    } else {
      // Max seats reached
      console.warn('Maximum seat selection reached')
    }
  }, [seat, toggleSeatSelection, isSelected])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<SVGCircleElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleClick()
      }
    },
    [handleClick]
  )

  const handleFocus = useCallback(() => {
    setFocusedSeat(seat.id)
  }, [seat.id, setFocusedSeat])

  const handleBlur = useCallback(() => {
    setFocusedSeat(null)
  }, [setFocusedSeat])

  const color = getSeatColor(seat, isSelected, showHeatMap, isDarkMode)
  const isInteractive = canSelectSeat(seat)

  const ariaLabel = `Seat ${seat.id}, Section ${seat.sectionLabel}, Row ${seat.rowIndex}, ${seat.status}, Price ${getFormattedPriceForTier(seat.priceTier)}${isSelected ? ', selected' : ''}`

  return (
    <circle
      cx={seat.x}
      cy={seat.y}
      r={10}
      fill={color}
      stroke={isFocused ? '#1e40af' : 'transparent'}
      strokeWidth={isFocused ? 2 : 0}
      style={{
        cursor: isInteractive ? 'pointer' : 'not-allowed',
        transition: 'fill 150ms ease, stroke 150ms ease',
        opacity: isInteractive ? 1 : 0.5,
      }}
      onClick={isInteractive ? handleClick : undefined}
      onKeyDown={isInteractive ? handleKeyDown : undefined}
      onFocus={isInteractive ? handleFocus : undefined}
      onBlur={isInteractive ? handleBlur : undefined}
      tabIndex={isInteractive ? 0 : -1}
      role="button"
      aria-label={ariaLabel}
      aria-pressed={isSelected}
      data-seat-id={seat.id}
    />
  )
}

// Memoize to prevent re-renders when parent updates
export const Seat = memo(SeatComponent, (prev, next) => {
  return (
    prev.seat.id === next.seat.id &&
    prev.seat.status === next.seat.status &&
    prev.seat.priceTier === next.seat.priceTier &&
    prev.isSelected === next.isSelected &&
    prev.isFocused === next.isFocused
  )
})

