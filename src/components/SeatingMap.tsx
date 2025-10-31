/**
 * Main seating map component using SVG
 * Optimized for rendering large numbers of seats
 */

import { useMemo, useRef } from 'react'
import { useSeatingStore } from '../store/useSeatingStore'
import { getAllSeatsWithContext } from '../utils/seatHelpers'
import { useGestures } from '../hooks/useGestures'
import { Seat } from './Seat'
import { ZoomControls } from './ZoomControls'
import styles from './SeatingMap.module.css'

export const SeatingMap = () => {
  const { venue, selectedSeats, focusedSeatId, viewportTransform } = useSeatingStore()
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Enable touch gestures and mouse wheel zoom
  useGestures(svgRef)

  // Get all seats with context
  const allSeats = useMemo(() => {
    if (!venue) return []
    return getAllSeatsWithContext(venue)
  }, [venue])


  // Calculate viewBox based on venue dimensions
  const viewBox = useMemo(() => {
    if (!venue) return '0 0 1024 768'
    const { width, height } = venue.map
    return `0 0 ${width} ${height}`
  }, [venue])

  if (!venue) {
    return (
      <div className={styles.placeholder}>
        <p>Loading venue map...</p>
      </div>
    )
  }

  return (
    <div className={styles.container} ref={containerRef}>
      <svg
        ref={svgRef}
        viewBox={viewBox}
        className={styles.svg}
        role="application"
        aria-label={`${venue.name} seating map`}
        preserveAspectRatio="xMidYMid meet"
      >
        <g
          transform={`translate(${viewportTransform.x}, ${viewportTransform.y}) scale(${viewportTransform.scale})`}
        >
          {/* Render all seats */}
          {allSeats.map((seat) => (
            <Seat
              key={seat.id}
              seat={seat}
              isSelected={selectedSeats.has(seat.id)}
              isFocused={focusedSeatId === seat.id}
            />
          ))}
        </g>
      </svg>

      {/* Venue name overlay */}
      <div className={styles.venueInfo}>
        <h2>{venue.name}</h2>
        <p>{allSeats.length} seats</p>
      </div>

      {/* Zoom controls */}
      <ZoomControls />
    </div>
  )
}

