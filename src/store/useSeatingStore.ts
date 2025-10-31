/**
 * Central state management using Zustand
 * Handles venue data, seat selection, and UI state
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Venue, SeatWithContext } from '../types/venue'

interface SeatingState {
  // Venue data
  venue: Venue | null
  isLoading: boolean
  error: string | null

  // Selection state
  selectedSeats: Map<string, SeatWithContext>
  focusedSeatId: string | null
  maxSeats: number

  // UI state
  showHeatMap: boolean
  isDarkMode: boolean
  viewportTransform: { x: number; y: number; scale: number }

  // Actions
  setVenue: (venue: Venue) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  toggleSeatSelection: (seat: SeatWithContext) => boolean
  clearSelection: () => void
  setFocusedSeat: (seatId: string | null) => void
  toggleHeatMap: () => void
  toggleDarkMode: () => void
  setViewportTransform: (transform: { x: number; y: number; scale: number }) => void
  getSubtotal: () => number
}

// Price tier mapping (in cents to avoid floating point issues)
const PRICE_TIERS: Record<number, number> = {
  1: 15000, // $150
  2: 10000, // $100
  3: 5000, // $50
}

export const useSeatingStore = create<SeatingState>()(
  persist(
    (set, get) => ({
      // Initial state
      venue: null,
      isLoading: false,
      error: null,
      selectedSeats: new Map(),
      focusedSeatId: null,
      maxSeats: 8,
      showHeatMap: false,
      isDarkMode: false,
      viewportTransform: { x: 0, y: 0, scale: 1 },

      // Venue actions
      setVenue: (venue) => set({ venue, error: null }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error, isLoading: false }),

      // Selection actions
      toggleSeatSelection: (seat) => {
        const { selectedSeats, maxSeats } = get()
        const newSelection = new Map(selectedSeats)

        if (newSelection.has(seat.id)) {
          // Deselect
          newSelection.delete(seat.id)
          set({ selectedSeats: newSelection })
          return true
        } else {
          // Check if we can select more seats
          if (newSelection.size >= maxSeats) {
            return false
          }
          // Select
          newSelection.set(seat.id, seat)
          set({ selectedSeats: newSelection })
          return true
        }
      },

      clearSelection: () => set({ selectedSeats: new Map() }),

      setFocusedSeat: (focusedSeatId) => set({ focusedSeatId }),

      // UI actions
      toggleHeatMap: () => set((state) => ({ showHeatMap: !state.showHeatMap })),

      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

      setViewportTransform: (viewportTransform) => set({ viewportTransform }),

      // Computed values
      getSubtotal: () => {
        const { selectedSeats } = get()
        let total = 0
        selectedSeats.forEach((seat) => {
          total += PRICE_TIERS[seat.priceTier] || 0
        })
        return total
      },
    }),
    {
      name: 'seating-storage',
      partialize: (state) => ({
        // Only persist selection and UI preferences
        selectedSeats: Array.from(state.selectedSeats.entries()),
        isDarkMode: state.isDarkMode,
      }),
      // Custom merge to handle Map serialization
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<{
          selectedSeats: [string, SeatWithContext][]
          isDarkMode: boolean
        }>

        return {
          ...currentState,
          selectedSeats: new Map(persisted.selectedSeats || []),
          isDarkMode: persisted.isDarkMode ?? currentState.isDarkMode,
        }
      },
    }
  )
)

export const PRICE_TIER_MAP = PRICE_TIERS

