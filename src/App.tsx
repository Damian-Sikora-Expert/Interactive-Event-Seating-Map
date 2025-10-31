/**
 * Main application component
 * Orchestrates layout and manages theme
 */

import { useEffect } from 'react'
import { useSeatingStore } from './store/useSeatingStore'
import { useVenueData } from './hooks/useVenueData'
import { SeatingMap } from './components/SeatingMap'
import { SeatDetails } from './components/SeatDetails'
import { SelectionSummary } from './components/SelectionSummary'
import { Controls } from './components/Controls'
import { PerformanceStats } from './components/PerformanceStats'
import styles from './App.module.css'

function App() {
  const { isDarkMode } = useSeatingStore()
  const { isLoading, error } = useVenueData()

  // Apply theme to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark')
    } else {
      document.documentElement.removeAttribute('data-theme')
    }
  }, [isDarkMode])

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>Loading venue data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.error}>
        <h2>Error Loading Venue</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    )
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1>Interactive Event Seating Map</h1>
        <p>Select up to 8 seats for your event</p>
      </header>

      <main className={styles.main}>
        {/* Left sidebar - Controls */}
        <aside className={styles.sidebar}>
          <Controls />
        </aside>

        {/* Center - Seating Map */}
        <section className={styles.mapSection}>
          <SeatingMap />
        </section>

        {/* Right sidebar - Details and Selection */}
        <aside className={styles.rightSidebar}>
          <div className={styles.detailsContainer}>
            <SeatDetails />
          </div>
          <div className={styles.summaryContainer}>
            <SelectionSummary />
          </div>
        </aside>
      </main>

      <footer className={styles.footer}>
        <p>© 2025 Interactive Seating. All rights reserved.</p>
      </footer>

      {/* Performance monitoring (Ctrl+Shift+P to toggle) */}
      <PerformanceStats />
    </div>
  )
}

export default App

