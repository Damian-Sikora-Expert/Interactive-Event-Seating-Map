/**
 * Performance monitoring and profiling utilities
 */

export interface PerformanceMetrics {
  renderTime: number
  selectionTime: number
  totalSeats: number
  fps: number
  memoryUsage?: number
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    renderTime: 0,
    selectionTime: 0,
    totalSeats: 0,
    fps: 60,
  }

  private lastFrameTime: number = performance.now()
  private frameCount: number = 0

  /**
   * Start monitoring FPS
   */
  startFPSMonitoring() {
    const measureFPS = () => {
      const now = performance.now()
      this.frameCount++

      if (now >= this.lastFrameTime + 1000) {
        this.metrics.fps = Math.round((this.frameCount * 1000) / (now - this.lastFrameTime))
        this.frameCount = 0
        this.lastFrameTime = now
      }

      requestAnimationFrame(measureFPS)
    }

    requestAnimationFrame(measureFPS)
  }

  /**
   * Measure render time
   */
  measureRenderTime(callback: () => void): number {
    const start = performance.now()
    callback()
    const end = performance.now()
    const duration = end - start
    this.metrics.renderTime = duration
    return duration
  }

  /**
   * Measure selection time
   */
  async measureSelectionTime(callback: () => Promise<void> | void): Promise<number> {
    const start = performance.now()
    await callback()
    const end = performance.now()
    const duration = end - start
    this.metrics.selectionTime = duration
    return duration
  }

  /**
   * Get memory usage (if available)
   */
  getMemoryUsage(): number | undefined {
    if ('memory' in performance && (performance as any).memory) {
      const memory = (performance as any).memory
      return Math.round(memory.usedJSHeapSize / 1048576) // Convert to MB
    }
    return undefined
  }

  /**
   * Get current metrics
   */
  getMetrics(): PerformanceMetrics {
    return {
      ...this.metrics,
      memoryUsage: this.getMemoryUsage(),
    }
  }

  /**
   * Log performance report
   */
  logReport() {
    const metrics = this.getMetrics()
    console.group('🔍 Performance Report')
    console.log(`Render Time: ${metrics.renderTime.toFixed(2)}ms`)
    console.log(`Selection Time: ${metrics.selectionTime.toFixed(2)}ms`)
    console.log(`Total Seats: ${metrics.totalSeats}`)
    console.log(`FPS: ${metrics.fps}`)
    if (metrics.memoryUsage) {
      console.log(`Memory Usage: ${metrics.memoryUsage}MB`)
    }
    console.groupEnd()
  }

  /**
   * Export metrics as JSON
   */
  exportMetrics(): string {
    return JSON.stringify(this.getMetrics(), null, 2)
  }

  /**
   * Reset metrics
   */
  reset() {
    this.metrics = {
      renderTime: 0,
      selectionTime: 0,
      totalSeats: 0,
      fps: 60,
    }
  }
}

// Singleton instance
export const performanceMonitor = new PerformanceMonitor()

// Start monitoring FPS
if (typeof window !== 'undefined') {
  performanceMonitor.startFPSMonitoring()
}

