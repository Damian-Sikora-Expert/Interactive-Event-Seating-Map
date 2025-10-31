/**
 * WebSocket service for live seat status updates
 * Simulates real-time seat availability changes
 */

import type { SeatStatus } from '../types/venue'

export interface SeatUpdateMessage {
  type: 'seat_update'
  seatId: string
  status: SeatStatus
  timestamp: number
}

export interface ConnectionMessage {
  type: 'connected' | 'disconnected'
  timestamp: number
}

export type WebSocketMessage = SeatUpdateMessage | ConnectionMessage

type MessageHandler = (message: WebSocketMessage) => void

class WebSocketService {
  private connected: boolean = false
  private handlers: Set<MessageHandler> = new Set()
  private simulationInterval: NodeJS.Timeout | null = null
  private reconnectTimeout: NodeJS.Timeout | null = null

  /**
   * Connect to WebSocket server (simulated)
   */
  connect() {
    if (this.connected) return

    console.log('[WebSocket] Connecting...')
    
    // Simulate connection delay
    setTimeout(() => {
      this.connected = true
      console.log('[WebSocket] Connected')
      
      this.notifyHandlers({
        type: 'connected',
        timestamp: Date.now(),
      })

      // Start simulating random seat updates
      this.startSimulation()
    }, 1000)
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect() {
    if (!this.connected) return

    console.log('[WebSocket] Disconnecting...')
    this.connected = false
    this.stopSimulation()

    this.notifyHandlers({
      type: 'disconnected',
      timestamp: Date.now(),
    })
  }

  /**
   * Subscribe to WebSocket messages
   */
  subscribe(handler: MessageHandler) {
    this.handlers.add(handler)
    return () => this.unsubscribe(handler)
  }

  /**
   * Unsubscribe from WebSocket messages
   */
  unsubscribe(handler: MessageHandler) {
    this.handlers.delete(handler)
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connected
  }

  /**
   * Notify all handlers
   */
  private notifyHandlers(message: WebSocketMessage) {
    this.handlers.forEach((handler) => {
      try {
        handler(message)
      } catch (error) {
        console.error('[WebSocket] Handler error:', error)
      }
    })
  }

  /**
   * Start simulating seat updates
   */
  private startSimulation() {
    // Simulate seat status changes every 5-10 seconds
    this.simulationInterval = setInterval(() => {
      if (!this.connected) return

      // Randomly update a seat status
      const seatId = this.getRandomSeatId()
      const status = this.getRandomStatus()

      this.notifyHandlers({
        type: 'seat_update',
        seatId,
        status,
        timestamp: Date.now(),
      })
    }, Math.random() * 5000 + 5000) // 5-10 seconds
  }

  /**
   * Stop simulation
   */
  private stopSimulation() {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval)
      this.simulationInterval = null
    }
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout)
      this.reconnectTimeout = null
    }
  }

  /**
   * Get random seat ID for simulation
   */
  private getRandomSeatId(): string {
    const sections = ['A', 'B', 'C']
    const section = sections[Math.floor(Math.random() * sections.length)]
    const row = Math.floor(Math.random() * 2) + 1
    const seat = Math.floor(Math.random() * 8) + 1
    return `${section}-${row}-${String(seat).padStart(2, '0')}`
  }

  /**
   * Get random status for simulation
   */
  private getRandomStatus(): SeatStatus {
    const statuses: SeatStatus[] = ['available', 'reserved', 'held']
    return statuses[Math.floor(Math.random() * statuses.length)]
  }
}

// Singleton instance
export const websocketService = new WebSocketService()

