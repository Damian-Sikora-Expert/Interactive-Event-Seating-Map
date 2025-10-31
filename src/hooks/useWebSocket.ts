/**
 * Hook to use WebSocket for live updates
 */

import { useEffect } from 'react'
import { websocketService, type WebSocketMessage } from '../services/websocket'
import { useSeatingStore } from '../store/useSeatingStore'

export const useWebSocket = (enabled: boolean = false) => {
  const { venue, setVenue } = useSeatingStore()

  useEffect(() => {
    if (!enabled || !venue) return

    const handleMessage = (message: WebSocketMessage) => {
      if (message.type === 'seat_update') {
        console.log('[WebSocket] Seat update:', message.seatId, '->', message.status)
        
        // Update seat status in venue data
        const updatedVenue = {
          ...venue,
          sections: venue.sections.map((section) => ({
            ...section,
            rows: section.rows.map((row) => ({
              ...row,
              seats: row.seats.map((seat) =>
                seat.id === message.seatId
                  ? { ...seat, status: message.status }
                  : seat
              ),
            })),
          })),
        }

        setVenue(updatedVenue)
      } else if (message.type === 'connected') {
        console.log('[WebSocket] Connected to live updates')
      } else if (message.type === 'disconnected') {
        console.log('[WebSocket] Disconnected from live updates')
      }
    }

    websocketService.connect()
    const unsubscribe = websocketService.subscribe(handleMessage)

    return () => {
      unsubscribe()
      websocketService.disconnect()
    }
  }, [enabled, venue, setVenue])

  return {
    isConnected: websocketService.isConnected(),
  }
}

