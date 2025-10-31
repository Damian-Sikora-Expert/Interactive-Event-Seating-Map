/**
 * Unit tests for seat helper functions
 */

import { describe, it, expect } from 'vitest'
import { getAllSeatsWithContext, canSelectSeat, findAdjacentSeats } from '../seatHelpers'
import type { Venue, Seat } from '../../types/venue'

describe('Seat Helpers', () => {
  const mockVenue: Venue = {
    venueId: 'test-venue',
    name: 'Test Venue',
    map: { width: 1024, height: 768 },
    sections: [
      {
        id: 'A',
        label: 'Section A',
        transform: { x: 0, y: 0, scale: 1 },
        rows: [
          {
            index: 1,
            seats: [
              {
                id: 'A-1-01',
                col: 1,
                x: 50,
                y: 40,
                priceTier: 1,
                status: 'available',
              },
              {
                id: 'A-1-02',
                col: 2,
                x: 80,
                y: 40,
                priceTier: 1,
                status: 'available',
              },
              {
                id: 'A-1-03',
                col: 3,
                x: 110,
                y: 40,
                priceTier: 1,
                status: 'sold',
              },
            ],
          },
        ],
      },
    ],
  }

  describe('getAllSeatsWithContext', () => {
    it('should flatten all seats with context', () => {
      const seats = getAllSeatsWithContext(mockVenue)
      expect(seats).toHaveLength(3)
      expect(seats[0]).toMatchObject({
        id: 'A-1-01',
        sectionId: 'A',
        sectionLabel: 'Section A',
        rowIndex: 1,
      })
    })
  })

  describe('canSelectSeat', () => {
    it('should return true for available seats', () => {
      const seat: Seat = {
        id: 'A-1-01',
        col: 1,
        x: 50,
        y: 40,
        priceTier: 1,
        status: 'available',
      }
      expect(canSelectSeat(seat)).toBe(true)
    })

    it('should return false for non-available seats', () => {
      const statuses: Array<'reserved' | 'sold' | 'held'> = ['reserved', 'sold', 'held']
      statuses.forEach((status) => {
        const seat: Seat = {
          id: 'A-1-01',
          col: 1,
          x: 50,
          y: 40,
          priceTier: 1,
          status,
        }
        expect(canSelectSeat(seat)).toBe(false)
      })
    })
  })

  describe('findAdjacentSeats', () => {
    it('should find consecutive available seats', () => {
      const results = findAdjacentSeats(mockVenue, 2)
      expect(results.length).toBeGreaterThan(0)
      expect(results[0]).toHaveLength(2)
    })

    it('should not include non-consecutive seats', () => {
      const results = findAdjacentSeats(mockVenue, 3)
      // Only 2 consecutive available seats (A-1-01 and A-1-02), third is sold
      expect(results).toHaveLength(0)
    })
  })
})

