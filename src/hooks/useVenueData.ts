/**
 * Hook to load venue data from JSON file
 */

import { useEffect } from 'react'
import { useSeatingStore } from '../store/useSeatingStore'
import type { Venue } from '../types/venue'

export const useVenueData = () => {
  const { setVenue, setLoading, setError, isLoading, error } = useSeatingStore()

  useEffect(() => {
    const loadVenue = async () => {
      setLoading(true)
      try {
        const response = await fetch('/venue.json')
        if (!response.ok) {
          throw new Error(`Failed to load venue data: ${response.statusText}`)
        }
        const data: Venue = await response.json()
        setVenue(data)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error occurred'
        setError(message)
      } finally {
        setLoading(false)
      }
    }

    loadVenue()
  }, [setVenue, setLoading, setError])

  return { isLoading, error }
}

