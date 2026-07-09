import { describe, it, expect } from "vitest"
import { findSubreddits, getSubredditDescription, getAllKeywords, getSubredditsForKeyword } from "../services/subredditMatcher.ts"

describe("subredditMatcher", () => {
  describe("findSubreddits", () => {
    it("maps anxiety to relevant subreddits", () => {
      const result = findSubreddits("I have anxiety about work")
      expect(result).toContain("Anxiety")
      expect(result).toContain("mentalhealth")
      expect(result.length).toBeGreaterThan(0)
      expect(result.length).toBeLessThanOrEqual(5)
    })

    it("maps fitness-related queries", () => {
      const result = findSubreddits("how to get fit and exercise more")
      expect(result.some((r) => ["fitness", "loseit", "running", "bodyweightfitness"].includes(r))).toBe(true)
    })

    it("maps sleep problems", () => {
      const result = findSubreddits("I can't sleep at night")
      expect(result).toContain("sleep")
    })

    it("maps motivation keywords", () => {
      const result = findSubreddits("I need motivation to get started")
      expect(result).toContain("GetMotivated")
    })

    it("maps budget queries", () => {
      const result = findSubreddits("I need help budgeting my money")
      expect(result).toContain("personalfinance")
    })

    it("returns defaults for unknown queries", () => {
      const result = findSubreddits("xyz foo bar baz qux")
      expect(result.length).toBeGreaterThan(0)
      expect(result).toContain("selfimprovement")
    })

    it("returns max 5 subreddits", () => {
      const result = findSubreddits("anxiety sleep motivation exercise budget")
      expect(result.length).toBeLessThanOrEqual(5)
    })

    it("handles special characters in input", () => {
      const result = findSubreddits("anxiety!!! help me, I'm stressed!!")
      expect(result).toContain("Anxiety")
    })

    it("matches on partial keywords", () => {
      const result = findSubreddits("depression")
      expect(result).toContain("depression")
    })
  })

  describe("getSubredditDescription", () => {
    it("returns description for known subreddit", () => {
      const desc = getSubredditDescription("Anxiety")
      expect(desc).toBeTruthy()
      expect(desc.length).toBeGreaterThan(0)
    })

    it("returns fallback for unknown subreddit", () => {
      const desc = getSubredditDescription("CompletelyUnknown")
      expect(desc).toContain("CompletelyUnknown")
    })
  })

  describe("getAllKeywords", () => {
    it("returns non-empty keyword list", () => {
      const keywords = getAllKeywords()
      expect(keywords.length).toBeGreaterThan(10)
      expect(keywords).toContain("anxiety")
    })
  })

  describe("getSubredditsForKeyword", () => {
    it("returns subreddits for known keyword", () => {
      const subs = getSubredditsForKeyword("anxiety")
      expect(subs).toContain("Anxiety")
      expect(subs.length).toBeGreaterThan(0)
    })

    it("returns empty for unknown keyword", () => {
      const subs = getSubredditsForKeyword("zzzunknown")
      expect(subs).toEqual([])
    })
  })
})
