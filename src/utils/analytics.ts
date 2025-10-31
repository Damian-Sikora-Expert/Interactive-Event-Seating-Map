/**
 * Analytics utility for tracking user interactions
 */

export interface AnalyticsEvent {
  category: string
  action: string
  label?: string
  value?: number
  timestamp: number
}

class Analytics {
  private events: AnalyticsEvent[] = []
  private sessionId: string

  constructor() {
    this.sessionId = this.generateSessionId()
    this.initializeSession()
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private initializeSession() {
    this.trackEvent({
      category: 'Session',
      action: 'Start',
      label: this.sessionId,
    })
  }

  /**
   * Track a custom event
   */
  trackEvent(event: Omit<AnalyticsEvent, 'timestamp'>) {
    const fullEvent: AnalyticsEvent = {
      ...event,
      timestamp: Date.now(),
    }

    this.events.push(fullEvent)
    console.log('[Analytics]', fullEvent)

    // In production, send to analytics service
    // this.sendToServer(fullEvent)
  }

  /**
   * Track seat selection
   */
  trackSeatSelection(seatId: string, action: 'select' | 'deselect') {
    this.trackEvent({
      category: 'Seat',
      action: action === 'select' ? 'Selected' : 'Deselected',
      label: seatId,
    })
  }

  /**
   * Track feature usage
   */
  trackFeatureUsage(feature: string, enabled: boolean) {
    this.trackEvent({
      category: 'Feature',
      action: enabled ? 'Enabled' : 'Disabled',
      label: feature,
    })
  }

  /**
   * Track seat search
   */
  trackSeatSearch(adjacentCount: number, found: boolean) {
    this.trackEvent({
      category: 'Search',
      action: 'Adjacent Seats',
      label: found ? 'Success' : 'Not Found',
      value: adjacentCount,
    })
  }

  /**
   * Track page view duration
   */
  trackPageDuration() {
    const duration = Date.now() - this.events[0].timestamp
    this.trackEvent({
      category: 'Session',
      action: 'Duration',
      value: Math.floor(duration / 1000), // in seconds
    })
  }

  /**
   * Track checkout initiation
   */
  trackCheckout(seatCount: number, totalAmount: number) {
    this.trackEvent({
      category: 'Checkout',
      action: 'Initiated',
      label: `${seatCount} seats`,
      value: totalAmount,
    })
  }

  /**
   * Get analytics summary
   */
  getSummary() {
    return {
      sessionId: this.sessionId,
      totalEvents: this.events.length,
      events: this.events,
      sessionDuration: this.events.length > 0 
        ? Date.now() - this.events[0].timestamp 
        : 0,
    }
  }

  /**
   * Export analytics data (for debugging)
   */
  exportData(): string {
    return JSON.stringify(this.getSummary(), null, 2)
  }
}

// Singleton instance
export const analytics = new Analytics()

// Track page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    analytics.trackPageDuration()
  })
}

