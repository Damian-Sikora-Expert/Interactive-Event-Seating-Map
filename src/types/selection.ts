/**
 * Type definitions for seat selection state
 */

import type { SeatWithContext } from './venue'

export interface SelectionState {
  selectedSeats: Map<string, SeatWithContext>
  focusedSeatId: string | null
  maxSeats: number
}

export interface SelectionSummary {
  seats: SeatWithContext[]
  totalSeats: number
  subtotal: number
}

