import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"

describe("app integration", () => {
  it("renders without crashing", async () => {
    const { default: App } = await import("../App.tsx")
    render(<App />)
    const heading = screen.getByRole("heading", { name: /Reddit/i })
    expect(heading).toBeInTheDocument()
  })

  it("shows tagline", async () => {
    const { default: App } = await import("../App.tsx")
    render(<App />)
    expect(screen.getByText(/Solve your daily challenges/i)).toBeInTheDocument()
  })
})
