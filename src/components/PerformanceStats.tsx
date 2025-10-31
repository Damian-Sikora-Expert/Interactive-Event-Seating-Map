/**
 * Component to display performance statistics
 */

import { useEffect, useState } from 'react'
import { performanceMonitor } from '../utils/performance'
import styles from './PerformanceStats.module.css'

export const PerformanceStats = () => {
  const [stats, setStats] = useState(performanceMonitor.getMetrics())
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(performanceMonitor.getMetrics())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Toggle with keyboard shortcut: Ctrl/Cmd + Shift + P
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
        e.preventDefault()
        setIsVisible((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  if (!isVisible) return null

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h4>Performance Stats</h4>
        <button className={styles.closeButton} onClick={() => setIsVisible(false)}>
          ×
        </button>
      </div>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.label}>FPS:</span>
          <span className={`${styles.value} ${stats.fps < 30 ? styles.warning : ''}`}>
            {stats.fps}
          </span>
        </div>
        <div className={styles.stat}>
          <span className={styles.label}>Render:</span>
          <span className={styles.value}>{stats.renderTime.toFixed(2)}ms</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.label}>Selection:</span>
          <span className={styles.value}>{stats.selectionTime.toFixed(2)}ms</span>
        </div>
        {stats.memoryUsage && (
          <div className={styles.stat}>
            <span className={styles.label}>Memory:</span>
            <span className={styles.value}>{stats.memoryUsage}MB</span>
          </div>
        )}
      </div>
      <div className={styles.hint}>Press Ctrl+Shift+P to toggle</div>
    </div>
  )
}

