/**
 * Control panel for toggling features like heat map, dark mode, etc.
 */

import { useState } from 'react'
import { useSeatingStore } from '../store/useSeatingStore'
import { findAdjacentSeats } from '../utils/seatHelpers'
import { analytics } from '../utils/analytics'
import { useWebSocket } from '../hooks/useWebSocket'
import styles from './Controls.module.css'

export const Controls = () => {
  const {
    venue,
    showHeatMap,
    isDarkMode,
    toggleHeatMap,
    toggleDarkMode,
    toggleSeatSelection,
    selectedSeats,
  } = useSeatingStore()

  const [adjacentCount, setAdjacentCount] = useState(2)
  const [findingAdjacent, setFindingAdjacent] = useState(false)
  const [liveUpdatesEnabled, setLiveUpdatesEnabled] = useState(false)

  // Enable WebSocket live updates
  useWebSocket(liveUpdatesEnabled)

  const handleFindAdjacent = () => {
    if (!venue) return

    setFindingAdjacent(true)
    const results = findAdjacentSeats(venue, adjacentCount)

    if (results.length > 0) {
      // Select the first result found
      const firstResult = results[0]
      firstResult.forEach((seat) => {
        if (!selectedSeats.has(seat.id)) {
          toggleSeatSelection(seat)
        }
      })
      analytics.trackSeatSearch(adjacentCount, true)
    } else {
      alert(`No ${adjacentCount} adjacent seats found`)
      analytics.trackSeatSearch(adjacentCount, false)
    }

    setFindingAdjacent(false)
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>View Controls</h3>

      <div className={styles.controlGroup}>
        <button
          className={`${styles.button} ${showHeatMap ? styles.active : ''}`}
          onClick={() => {
            toggleHeatMap()
            analytics.trackFeatureUsage('Heat Map', !showHeatMap)
          }}
          aria-label="Toggle heat map view"
          aria-pressed={showHeatMap}
        >
          <span className={styles.icon}>🔥</span>
          Heat Map
        </button>

        <button
          className={`${styles.button} ${isDarkMode ? styles.active : ''}`}
          onClick={() => {
            toggleDarkMode()
            analytics.trackFeatureUsage('Dark Mode', !isDarkMode)
          }}
          aria-label="Toggle dark mode"
          aria-pressed={isDarkMode}
        >
          <span className={styles.icon}>{isDarkMode ? '☀️' : '🌙'}</span>
          {isDarkMode ? 'Light Mode' : 'Dark Mode'}
        </button>

        <button
          className={`${styles.button} ${liveUpdatesEnabled ? styles.active : ''}`}
          onClick={() => {
            setLiveUpdatesEnabled(!liveUpdatesEnabled)
            analytics.trackFeatureUsage('Live Updates', !liveUpdatesEnabled)
          }}
          aria-label="Toggle live updates"
          aria-pressed={liveUpdatesEnabled}
        >
          <span className={styles.icon}>📡</span>
          Live Updates
        </button>
      </div>

      <div className={styles.divider} />

      <div className={styles.adjacentControls}>
        <label htmlFor="adjacent-count" className={styles.label}>
          Find Adjacent Seats
        </label>
        <div className={styles.adjacentInputGroup}>
          <input
            id="adjacent-count"
            type="number"
            min={2}
            max={8}
            value={adjacentCount}
            onChange={(e) => setAdjacentCount(Number(e.target.value))}
            className={styles.input}
            aria-label="Number of adjacent seats to find"
          />
          <button
            className={styles.findButton}
            onClick={handleFindAdjacent}
            disabled={findingAdjacent}
            aria-label={`Find ${adjacentCount} adjacent seats`}
          >
            Find Seats
          </button>
        </div>
      </div>

      <div className={styles.legend}>
        <h4 className={styles.legendTitle}>Seat Status Legend</h4>
        <div className={styles.legendItems}>
          {showHeatMap ? (
            <>
              <div className={styles.legendItem}>
                <span
                  className={styles.legendDot}
                  style={{ backgroundColor: isDarkMode ? '#dc2626' : '#ef4444' }}
                />
                Available (Tier 1)
              </div>
              <div className={styles.legendItem}>
                <span
                  className={styles.legendDot}
                  style={{ backgroundColor: isDarkMode ? '#eab308' : '#facc15' }}
                />
                Available (Tier 2)
              </div>
              <div className={styles.legendItem}>
                <span
                  className={styles.legendDot}
                  style={{ backgroundColor: isDarkMode ? '#10b981' : '#22c55e' }}
                />
                Available (Tier 3)
              </div>
            </>
          ) : (
            <div className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ backgroundColor: isDarkMode ? '#22c55e' : '#10b981' }}
              />
              Available
            </div>
          )}
          <div className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ backgroundColor: isDarkMode ? '#f59e0b' : '#fbbf24' }}
            />
            Reserved
          </div>
          <div className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ backgroundColor: isDarkMode ? '#4b5563' : '#6b7280' }}
            />
            Sold
          </div>
          <div className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ backgroundColor: isDarkMode ? '#8b5cf6' : '#a855f7' }}
            />
            Held
          </div>
          <div className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ backgroundColor: isDarkMode ? '#60a5fa' : '#3b82f6' }}
            />
            Selected
          </div>
        </div>
      </div>
    </div>
  )
}

