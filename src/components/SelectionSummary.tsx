/**
 * Component to display selected seats and total price
 */

import { useSeatingStore } from '../store/useSeatingStore'
import { formatPrice, getFormattedPriceForTier } from '../utils/pricing'
import { analytics } from '../utils/analytics'
import styles from './SelectionSummary.module.css'

export const SelectionSummary = () => {
  const { selectedSeats, maxSeats, getSubtotal, clearSelection } = useSeatingStore()

  const selectedArray = Array.from(selectedSeats.values())
  const subtotal = getSubtotal()
  const count = selectedSeats.size

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          Selected Seats ({count}/{maxSeats})
        </h3>
        {count > 0 && (
          <button
            className={styles.clearButton}
            onClick={clearSelection}
            aria-label="Clear all selected seats"
          >
            Clear All
          </button>
        )}
      </div>

      {count === 0 ? (
        <div className={styles.empty}>
          <p>No seats selected</p>
          <p className={styles.hint}>
            Select up to {maxSeats} seats to continue
          </p>
        </div>
      ) : (
        <>
          <div className={styles.seatList}>
            {selectedArray.map((seat) => (
              <div key={seat.id} className={styles.seatItem}>
                <div className={styles.seatInfo}>
                  <span className={styles.seatId}>{seat.id}</span>
                  <span className={styles.seatLocation}>
                    {seat.sectionLabel}, Row {seat.rowIndex}
                  </span>
                </div>
                <span className={styles.seatPrice}>
                  {getFormattedPriceForTier(seat.priceTier)}
                </span>
              </div>
            ))}
          </div>

          <div className={styles.total}>
            <span className={styles.totalLabel}>Subtotal:</span>
            <span className={styles.totalAmount}>{formatPrice(subtotal)}</span>
          </div>

          <button 
            className={styles.checkoutButton} 
            aria-label="Proceed to checkout"
            onClick={() => analytics.trackCheckout(count, subtotal)}
          >
            Proceed to Checkout
          </button>
        </>
      )}
    </div>
  )
}

