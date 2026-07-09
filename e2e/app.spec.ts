import { test, expect } from "@playwright/test"

test.describe("RedditDailyFix E2E", () => {
  test("page loads with title", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveTitle(/RedditDailyFix/)
  })

  test("renders search input", async ({ page }) => {
    await page.goto("/")
    const input = page.getByPlaceholder(/What daily challenge/)
    await expect(input).toBeVisible()
  })

  test("renders example tags", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByText(/Try searching for/)).toBeVisible()
    await expect(page.getByRole("button", { name: /anxiety/ })).toBeVisible()
  })

  test("clicking example tag searches", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: /anxiety/ }).click()
    await page.waitForTimeout(2000)
    await expect(page.getByText(/Solutions for/)).toBeVisible()
  })

  test("search bar accepts input", async ({ page }) => {
    await page.goto("/")
    const input = page.getByPlaceholder(/What daily challenge/)
    await input.fill("I have trouble sleeping")
    await expect(input).toHaveValue("I have trouble sleeping")
  })

  test("theme toggle switches dark mode", async ({ page }) => {
    await page.goto("/")
    const toggle = page.getByLabel(/Switch to dark mode/)
    await toggle.click()
    const html = page.locator("html")
    await expect(html).toHaveClass(/dark/)
  })

  test("sign in button visible", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByText("Sign In")).toBeVisible()
  })

  test("responsive on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto("/")
    const heading = page.getByRole("heading", { name: /Reddit/ })
    await expect(heading).toBeVisible()
  })

  test("search works via API proxy", async ({ page }) => {
    await page.goto("/")
    const input = page.getByPlaceholder(/What daily challenge/)
    await input.fill("productivity tips")
    const searchBtn = page.getByRole("button", { name: /Find Solutions/ })
    await searchBtn.click()
    await page.waitForTimeout(3000)
    await expect(page.getByText(/community-tested solution/)).toBeVisible()
  })
})
