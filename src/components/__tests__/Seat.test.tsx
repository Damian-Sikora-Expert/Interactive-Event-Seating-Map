/**
 * Unit tests for Seat component
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import { Seat } from '../Seat'
import type { SeatWithContext } from '../../types/venue'

// Mock the store
vi.mock('../../store/useSeatingStore', () => ({
  useSeatingStore: () => ({
    toggleSeatSelection: vi.fn(() => true),
    setFocusedSeat: vi.fn(),
    showHeatMap: false,
    isDarkMode: false,
  }),
  PRICE_TIER_MAP: {
    1: 15000,
    2: 10000,
    3: 5000,
  },
}))

describe('Seat Component', () => {
  const mockSeat: SeatWithContext = {
    id: 'A-1-01',
    col: 1,
    x: 50,
    y: 40,
    priceTier: 1,
    status: 'available',
    sectionId: 'A',
    sectionLabel: 'Section A',
    rowIndex: 1,
  }

  it('should render a seat', () => {
    render(
      <svg>
        <Seat seat={mockSeat} isSelected={false} isFocused={false} />
      </svg>
    )

    const seat = screen.getByRole('button')
    expect(seat).toBeInTheDocument()
    expect(seat).toHaveAttribute('aria-label', expect.stringContaining('Seat A-1-01'))
  })

  it('should have correct aria-pressed when selected', () => {
    render(
      <svg>
        <Seat seat={mockSeat} isSelected={true} isFocused={false} />
      </svg>
    )

    const seat = screen.getByRole('button')
    expect(seat).toHaveAttribute('aria-pressed', 'true')
  })

  it('should be clickable when available', async () => {
    const user = userEvent.setup()
    render(
      <svg>
        <Seat seat={mockSeat} isSelected={false} isFocused={false} />
      </svg>
    )

    const seat = screen.getByRole('button')
    expect(seat).toHaveAttribute('tabindex', '0')
    
    await user.click(seat)
    // Verify it's clickable without errors
  })

  it('should not be interactive when sold', () => {
    const soldSeat = { ...mockSeat, status: 'sold' as const }
    render(
      <svg>
        <Seat seat={soldSeat} isSelected={false} isFocused={false} />
      </svg>
    )

    const seat = screen.getByRole('button')
    expect(seat).toHaveAttribute('tabindex', '-1')
  })
})

