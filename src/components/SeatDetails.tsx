/**
 * Component to display details of the focused seat
 */

import { useSeatingStore } from '../store/useSeatingStore'
import { getFormattedPriceForTier } from '../utils/pricing'
import { getAllSeatsWithContext } from '../utils/seatHelpers'
import styles from './SeatDetails.module.css'

export const SeatDetails = () => {
  const { venue, focusedSeatId } = useSeatingStore()

  // Find the focused seat
  const focusedSeat = (() => {
    if (!venue || !focusedSeatId) return null
    const allSeats = getAllSeatsWithContext(venue)
    return allSeats.find((seat) => seat.id === focusedSeatId) || null
  })()

  if (!focusedSeat) {
    return (
      <div className={styles.container}>
        <div className={styles.placeholder}>
          <p>Click or focus on a seat to see details</p>
        </div>
      </div>
    )
  }

  const statusColors: Record<string, string> = {
    available: '#10b981',
    reserved: '#fbbf24',
    sold: '#6b7280',
    held: '#a855f7',
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Seat Details</h3>
      
      <div className={styles.detail}>
        <span className={styles.label}>Seat ID:</span>
        <span className={styles.value}>{focusedSeat.id}</span>
      </div>

      <div className={styles.detail}>
        <span className={styles.label}>Section:</span>
        <span className={styles.value}>{focusedSeat.sectionLabel}</span>
      </div>

      <div className={styles.detail}>
        <span className={styles.label}>Row:</span>
        <span className={styles.value}>{focusedSeat.rowIndex}</span>
      </div>

      <div className={styles.detail}>
        <span className={styles.label}>Seat:</span>
        <span className={styles.value}>{focusedSeat.col}</span>
      </div>

      <div className={styles.detail}>
        <span className={styles.label}>Price:</span>
        <span className={styles.value}>
          {getFormattedPriceForTier(focusedSeat.priceTier)}
        </span>
      </div>

      <div className={styles.detail}>
        <span className={styles.label}>Status:</span>
        <span
          className={styles.status}
          style={{
            backgroundColor: statusColors[focusedSeat.status],
          }}
        >
          {focusedSeat.status}
        </span>
      </div>
    </div>
  )
}

