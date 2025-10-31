/**
 * Custom hook for handling touch gestures (pinch-to-zoom and pan)
 */

import { useEffect, useRef, RefObject } from 'react'
import { useSeatingStore } from '../store/useSeatingStore'

interface GestureState {
  isPanning: boolean
  isPinching: boolean
  lastDistance: number
  lastX: number
  lastY: number
  initialScale: number
}

export const useGestures = (elementRef: RefObject<SVGSVGElement>) => {
  const { viewportTransform, setViewportTransform } = useSeatingStore()
  const gestureState = useRef<GestureState>({
    isPanning: false,
    isPinching: false,
    lastDistance: 0,
    lastX: 0,
    lastY: 0,
    initialScale: 1,
  })

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const getDistance = (touches: TouchList): number => {
      const dx = touches[0].clientX - touches[1].clientX
      const dy = touches[0].clientY - touches[1].clientY
      return Math.sqrt(dx * dx + dy * dy)
    }


    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        // Pinch gesture
        e.preventDefault()
        gestureState.current.isPinching = true
        gestureState.current.lastDistance = getDistance(e.touches)
        gestureState.current.initialScale = viewportTransform.scale
      } else if (e.touches.length === 1) {
        // Pan gesture
        gestureState.current.isPanning = true
        gestureState.current.lastX = e.touches[0].clientX
        gestureState.current.lastY = e.touches[0].clientY
      }
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (gestureState.current.isPinching && e.touches.length === 2) {
        e.preventDefault()
        const distance = getDistance(e.touches)
        const scale = (distance / gestureState.current.lastDistance) * gestureState.current.initialScale

        // Constrain scale between 0.5 and 5
        const constrainedScale = Math.min(Math.max(scale, 0.5), 5)

        setViewportTransform({
          ...viewportTransform,
          scale: constrainedScale,
        })
      } else if (gestureState.current.isPanning && e.touches.length === 1) {
        e.preventDefault()
        const deltaX = e.touches[0].clientX - gestureState.current.lastX
        const deltaY = e.touches[0].clientY - gestureState.current.lastY

        setViewportTransform({
          ...viewportTransform,
          x: viewportTransform.x + deltaX,
          y: viewportTransform.y + deltaY,
        })

        gestureState.current.lastX = e.touches[0].clientX
        gestureState.current.lastY = e.touches[0].clientY
      }
    }

    const handleTouchEnd = () => {
      gestureState.current.isPanning = false
      gestureState.current.isPinching = false
    }

    // Mouse wheel zoom for desktop
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = e.deltaY > 0 ? 0.9 : 1.1
      const newScale = viewportTransform.scale * delta

      // Constrain scale
      const constrainedScale = Math.min(Math.max(newScale, 0.5), 5)

      setViewportTransform({
        ...viewportTransform,
        scale: constrainedScale,
      })
    }

    element.addEventListener('touchstart', handleTouchStart, { passive: false })
    element.addEventListener('touchmove', handleTouchMove, { passive: false })
    element.addEventListener('touchend', handleTouchEnd)
    element.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      element.removeEventListener('touchstart', handleTouchStart)
      element.removeEventListener('touchmove', handleTouchMove)
      element.removeEventListener('touchend', handleTouchEnd)
      element.removeEventListener('wheel', handleWheel)
    }
  }, [elementRef, viewportTransform, setViewportTransform])
}

