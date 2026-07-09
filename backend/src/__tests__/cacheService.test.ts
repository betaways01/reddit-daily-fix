import { describe, it, expect } from "vitest"
import { findSubreddits } from "../services/subredditMatcher.ts"

describe("cacheService integration", () => {
  it("findSubreddits produces deterministic results", () => {
    const r1 = findSubreddits("anxiety")
    const r2 = findSubreddits("anxiety")
    expect(r1).toEqual(r2)
  })

  it("different capitalizations produce same results", () => {
    const lower = findSubreddits("sleep")
    const upper = findSubreddits("SLEEP")
    expect(lower).toEqual(upper)
  })
})
