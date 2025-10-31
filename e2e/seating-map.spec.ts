/**
 * End-to-end tests for the seating map application
 */

import { test, expect } from '@playwright/test'

test.describe('Interactive Seating Map', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should load the application', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /interactive event seating map/i })).toBeVisible()
  })

  test('should display the venue map', async ({ page }) => {
    await expect(page.locator('svg[role="application"]')).toBeVisible()
  })

  test('should select a seat on click', async ({ page }) => {
    // Wait for seats to load
    await page.waitForSelector('[data-seat-id]')

    // Click an available seat
    const availableSeat = page.locator('[data-seat-id^="A-"][role="button"]').first()
    await availableSeat.click()

    // Verify selection summary updates
    await expect(page.getByText(/selected seats \(1\/8\)/i)).toBeVisible()
  })

  test('should display seat details on focus', async ({ page }) => {
    await page.waitForSelector('[data-seat-id]')

    const seat = page.locator('[data-seat-id^="A-"][role="button"]').first()
    await seat.focus()

    // Verify seat details are shown
    await expect(page.getByText(/seat details/i)).toBeVisible()
  })

  test('should not allow selecting more than 8 seats', async ({ page }) => {
    await page.waitForSelector('[data-seat-id]')

    const availableSeats = page.locator('[data-seat-id][role="button"]')
    const count = await availableSeats.count()

    // Try to select 9 seats (if available)
    const toSelect = Math.min(count, 9)
    for (let i = 0; i < toSelect; i++) {
      await availableSeats.nth(i).click()
      await page.waitForTimeout(100) // Small delay between clicks
    }

    // Should show max 8 seats selected
    await expect(page.getByText(/selected seats \(8\/8\)/i)).toBeVisible()
  })

  test('should toggle dark mode', async ({ page }) => {
    const darkModeButton = page.getByRole('button', { name: /dark mode/i })
    await darkModeButton.click()

    // Check if theme attribute is set
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
    expect(theme).toBe('dark')
  })

  test('should toggle heat map', async ({ page }) => {
    const heatMapButton = page.getByRole('button', { name: /heat map/i })
    await heatMapButton.click()

    // Verify button shows active state
    await expect(heatMapButton).toHaveAttribute('aria-pressed', 'true')
  })

  test('should persist selection after reload', async ({ page }) => {
    await page.waitForSelector('[data-seat-id]')

    // Select a seat
    const seat = page.locator('[data-seat-id^="A-"][role="button"]').first()
    const seatId = await seat.getAttribute('data-seat-id')
    await seat.click()

    // Reload page
    await page.reload()
    await page.waitForSelector('[data-seat-id]')

    // Verify seat is still selected
    const reloadedSeat = page.locator(`[data-seat-id="${seatId}"]`)
    await expect(reloadedSeat).toHaveAttribute('aria-pressed', 'true')
  })

  test('should support keyboard navigation', async ({ page }) => {
    await page.waitForSelector('[data-seat-id]')

    const seat = page.locator('[data-seat-id^="A-"][role="button"]').first()
    await seat.focus()
    await page.keyboard.press('Enter')

    // Verify seat was selected
    await expect(page.getByText(/selected seats \(1\/8\)/i)).toBeVisible()
  })

  test('should be responsive on mobile', async ({ page, isMobile }) => {
    if (!isMobile) {
      test.skip()
    }

    await expect(page.getByRole('heading', { name: /interactive event seating map/i })).toBeVisible()
    await expect(page.locator('svg[role="application"]')).toBeVisible()
  })
})

