/**
 * Zoom controls component for desktop and mobile
 */

import { useSeatingStore } from '../store/useSeatingStore'
import styles from './ZoomControls.module.css'

export const ZoomControls = () => {
  const { viewportTransform, setViewportTransform } = useSeatingStore()

  const handleZoomIn = () => {
    const newScale = Math.min(viewportTransform.scale * 1.2, 5)
    setViewportTransform({ ...viewportTransform, scale: newScale })
  }

  const handleZoomOut = () => {
    const newScale = Math.max(viewportTransform.scale * 0.8, 0.5)
    setViewportTransform({ ...viewportTransform, scale: newScale })
  }

  const handleReset = () => {
    setViewportTransform({ x: 0, y: 0, scale: 1 })
  }

  return (
    <div className={styles.container}>
      <button
        className={styles.button}
        onClick={handleZoomIn}
        aria-label="Zoom in"
        title="Zoom in"
      >
        +
      </button>
      <button
        className={styles.button}
        onClick={handleReset}
        aria-label="Reset zoom"
        title="Reset zoom"
      >
        ⊙
      </button>
      <button
        className={styles.button}
        onClick={handleZoomOut}
        aria-label="Zoom out"
        title="Zoom out"
      >
        −
      </button>
      <div className={styles.scaleInfo}>{Math.round(viewportTransform.scale * 100)}%</div>
    </div>
  )
}

