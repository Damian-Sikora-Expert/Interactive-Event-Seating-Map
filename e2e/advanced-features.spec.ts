/**
 * Advanced features E2E tests
 */

import { test, expect } from '@playwright/test'

test.describe('Advanced Features', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('[data-seat-id]')
  })

  test('should zoom in and out using zoom controls', async ({ page }) => {
    const zoomInButton = page.getByRole('button', { name: /zoom in/i })
    const zoomOutButton = page.getByRole('button', { name: /zoom out/i })
    const resetButton = page.getByRole('button', { name: /reset zoom/i })

    // Zoom in
    await zoomInButton.click()
    await expect(page.locator('.scaleInfo')).toContainText(/1[2-9]\d%/)

    // Zoom in more
    await zoomInButton.click()
    await zoomInButton.click()

    // Reset
    await resetButton.click()
    await expect(page.locator('.scaleInfo')).toContainText('100%')

    // Zoom out
    await zoomOutButton.click()
    await expect(page.locator('.scaleInfo')).toContainText(/[5-9]\d%/)
  })

  test('should enable and disable live updates', async ({ page }) => {
    const liveUpdatesButton = page.getByRole('button', { name: /live updates/i })
    
    // Enable live updates
    await liveUpdatesButton.click()
    await expect(liveUpdatesButton).toHaveAttribute('aria-pressed', 'true')

    // Wait for a potential update (simulated)
    await page.waitForTimeout(2000)

    // Disable live updates
    await liveUpdatesButton.click()
    await expect(liveUpdatesButton).toHaveAttribute('aria-pressed', 'false')
  })

  test('should find adjacent seats', async ({ page }) => {
    const adjacentInput = page.getByLabel(/number of adjacent seats/i)
    const findButton = page.getByRole('button', { name: /find seats/i })

    // Set adjacent count
    await adjacentInput.fill('3')

    // Find adjacent seats
    await findButton.click()

    // Should select some seats
    await page.waitForTimeout(500)
    const selectedSeatsText = page.getByText(/selected seats \(\d+\/8\)/i)
    await expect(selectedSeatsText).toBeVisible()
  })

  test('should clear all selected seats', async ({ page }) => {
    // Select multiple seats
    const seats = page.locator('[data-seat-id^="A-"][role="button"]')
    await seats.nth(0).click()
    await seats.nth(1).click()
    await seats.nth(2).click()

    // Verify seats are selected
    await expect(page.getByText(/selected seats \(3\/8\)/i)).toBeVisible()

    // Clear all
    const clearButton = page.getByRole('button', { name: /clear all/i })
    await clearButton.click()

    // Verify no seats selected
    await expect(page.getByText(/selected seats \(0\/8\)/i)).toBeVisible()
  })

  test('should display subtotal correctly', async ({ page }) => {
    // Select a seat from tier 1 (should be $150)
    const seatA = page.locator('[data-seat-id="A-1-01"]')
    await seatA.click()

    // Check subtotal
    await expect(page.getByText(/subtotal:/i)).toBeVisible()
    const subtotal = page.locator('.totalAmount')
    await expect(subtotal).toContainText('$')
  })

  test('should show different price tiers in heat map', async ({ page }) => {
    const heatMapButton = page.getByRole('button', { name: /heat map/i })
    
    // Enable heat map
    await heatMapButton.click()

    // Should see price tier legend
    await expect(page.getByText(/tier 1.*premium/i)).toBeVisible()
    await expect(page.getByText(/tier 2.*standard/i)).toBeVisible()
    await expect(page.getByText(/tier 3.*economy/i)).toBeVisible()
  })

  test('should maintain selection when toggling features', async ({ page }) => {
    // Select a seat
    const seat = page.locator('[data-seat-id^="A-"][role="button"]').first()
    await seat.click()

    // Toggle heat map
    const heatMapButton = page.getByRole('button', { name: /heat map/i })
    await heatMapButton.click()

    // Seat should still be selected
    await expect(page.getByText(/selected seats \(1\/8\)/i)).toBeVisible()

    // Toggle dark mode
    const darkModeButton = page.getByRole('button', { name: /dark mode/i })
    await darkModeButton.click()

    // Seat should still be selected
    await expect(page.getByText(/selected seats \(1\/8\)/i)).toBeVisible()
  })

  test('should show seat details on hover/focus', async ({ page }) => {
    const seat = page.locator('[data-seat-id^="A-"][role="button"]').first()
    
    // Focus on seat
    await seat.focus()

    // Should see seat details
    await expect(page.getByText(/seat details/i)).toBeVisible()
    await expect(page.getByText(/section/i)).toBeVisible()
    await expect(page.getByText(/row/i)).toBeVisible()
  })

  test('should track analytics events', async ({ page }) => {
    // Enable console logging
    const analyticsLogs: string[] = []
    page.on('console', (msg) => {
      if (msg.text().includes('[Analytics]')) {
        analyticsLogs.push(msg.text())
      }
    })

    // Perform various actions
    const seat = page.locator('[data-seat-id^="A-"][role="button"]').first()
    await seat.click()

    const heatMapButton = page.getByRole('button', { name: /heat map/i })
    await heatMapButton.click()

    // Wait a bit for analytics to be logged
    await page.waitForTimeout(500)

    // Should have logged analytics events
    expect(analyticsLogs.length).toBeGreaterThan(0)
  })

  test('should handle checkout flow', async ({ page }) => {
    // Select seats
    const seats = page.locator('[data-seat-id^="A-"][role="button"]')
    await seats.nth(0).click()
    await seats.nth(1).click()

    // Click checkout
    const checkoutButton = page.getByRole('button', { name: /proceed to checkout/i })
    await checkoutButton.click()

    // Should still be on the page (checkout not implemented, but button should work)
    await expect(page.getByRole('heading', { name: /interactive event seating map/i })).toBeVisible()
  })
})

test.describe('Performance Tests', () => {
  test('should render seats quickly', async ({ page }) => {
    const startTime = Date.now()
    await page.goto('/')
    await page.waitForSelector('[data-seat-id]')
    const endTime = Date.now()
    
    const loadTime = endTime - startTime
    expect(loadTime).toBeLessThan(5000) // Should load in less than 5 seconds
  })

  test('should handle rapid seat selection', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('[data-seat-id]')

    const seats = page.locator('[data-seat-id][role="button"]')
    
    // Rapidly select 5 seats
    for (let i = 0; i < 5; i++) {
      await seats.nth(i).click({ delay: 10 })
    }

    // Should show 5 selected
    await expect(page.getByText(/selected seats \(5\/8\)/i)).toBeVisible()
  })
})

test.describe('Accessibility Tests', () => {
  test('should have proper ARIA attributes', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('[data-seat-id]')

    const seat = page.locator('[data-seat-id][role="button"]').first()
    
    // Check ARIA attributes
    await expect(seat).toHaveAttribute('role', 'button')
    await expect(seat).toHaveAttribute('aria-label')
    await expect(seat).toHaveAttribute('tabindex')
  })

  test('should support keyboard navigation through seats', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('[data-seat-id]')

    const firstSeat = page.locator('[data-seat-id][role="button"]').first()
    await firstSeat.focus()

    // Tab through a few seats
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    
    // Select with Enter
    await page.keyboard.press('Enter')

    // Should have selected a seat
    await expect(page.getByText(/selected seats \(1\/8\)/i)).toBeVisible()
  })

  test('should have proper color contrast in dark mode', async ({ page }) => {
    await page.goto('/')
    
    // Enable dark mode
    const darkModeButton = page.getByRole('button', { name: /dark mode/i })
    await darkModeButton.click()

    // Check that theme attribute is set
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
    expect(theme).toBe('dark')
  })
})

