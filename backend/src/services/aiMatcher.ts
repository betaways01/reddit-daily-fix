import { findSubreddits } from "./subredditMatcher.js"
import type { Solution } from "../types/index.js"

const AI_API_KEY = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY

interface AiMatchResult {
  subreddits: string[]
  reasoning: string
}

export async function aiMatchSubreddits(problem: string): Promise<AiMatchResult | null> {
  if (!AI_API_KEY) return null

  const provider = process.env.OPENAI_API_KEY ? "openai" : "anthropic"

  try {
    if (provider === "openai") {
      return await matchWithOpenAI(problem)
    }
    return await matchWithAnthropic(problem)
  } catch (err) {
    console.warn("⚠️  AI matching failed, falling back to keyword matching:", (err as Error).message)
    return null
  }
}

async function matchWithOpenAI(problem: string): Promise<AiMatchResult> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a Reddit expert. Given a user's daily life problem, suggest 3-5 most relevant subreddits where they can find solutions. Return ONLY valid JSON in this format: { "subreddits": ["subredditName1", "subredditName2"], "reasoning": "Brief explanation" }. Do not include r/ prefix.`,
        },
        { role: "user", content: problem },
      ],
      temperature: 0.3,
      max_tokens: 200,
    }),
  })

  if (!response.ok) throw new Error(`OpenAI API error: ${response.status}`)

  const data = (await response.json()) as {
    choices: Array<{ message: { content: string } }>
  }

  const content = data.choices[0]?.message?.content || ""
  const jsonMatch = content.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error("No JSON found in AI response")

  return JSON.parse(jsonMatch[0]) as AiMatchResult
}

async function matchWithAnthropic(problem: string): Promise<AiMatchResult> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-haiku-20240307",
      max_tokens: 200,
      messages: [
        {
          role: "user",
          content: `Given this problem: "${problem}", suggest 3-5 most relevant subreddits where the user can find solutions. Output JSON only: { "subreddits": ["name1", "name2"], "reasoning": "brief explanation" }. Do not include r/ prefix.`,
        },
      ],
    }),
  })

  if (!response.ok) throw new Error(`Anthropic API error: ${response.status}`)

  const data = (await response.json()) as {
    content: Array<{ type: string; text: string }>
  }

  const text = data.content[0]?.text || ""
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error("No JSON found in AI response")

  return JSON.parse(jsonMatch[0]) as AiMatchResult
}

export async function getAiEnhancedSubreddits(problem: string): Promise<{ subreddits: string[]; source: "ai" | "keyword" }> {
  const aiResult = await aiMatchSubreddits(problem)
  if (aiResult && aiResult.subreddits.length > 0) {
    console.log(`🤖 AI-matched subreddits for "${problem}": r/${aiResult.subreddits.join(", r/")}`)
    console.log(`   Reasoning: ${aiResult.reasoning}`)
    return { subreddits: aiResult.subreddits, source: "ai" }
  }

  const keywordResult = findSubreddits(problem)
  return { subreddits: keywordResult, source: "keyword" }
}

export function analyzeProblemSentiment(problem: string): {
  urgency: "low" | "medium" | "high"
  category: string
  problemType: "emotional" | "practical" | "habit" | "health" | "financial" | "relationship" | "general"
} {
  const lower = problem.toLowerCase()
  const urgencyWords = ["urgent", "desperate", "need help", "crisis", "emergency", "immediately", "asap", "can't take", "breaking"]
  const mediumWords = ["struggle", "difficult", "hard", "can't", "trouble", "issue", "problem"]

  let urgency: "low" | "medium" | "high" = "low"
  if (urgencyWords.some((w) => lower.includes(w))) urgency = "high"
  else if (mediumWords.some((w) => lower.includes(w))) urgency = "medium"

  let problemType: typeof analyzeProblemSentiment extends (...args: unknown[]) => infer R ? R extends { problemType: infer T } ? T : never : never
  problemType = "general" as never

  const typeMap: Array<{ keywords: string[]; type: typeof problemType }> = [
    { keywords: ["anxiety", "depress", "stress", "overwhelm", "panic", "fear", "lonely", "sad"], type: "emotional" as typeof problemType },
    { keywords: ["motivation", "procrastination", "productivity", "focus", "discipline", "organize"], type: "habit" as typeof problemType },
    { keywords: ["exercise", "fitness", "diet", "sleep", "weight", "health", "workout"], type: "health" as typeof problemType },
    { keywords: ["money", "budget", "finance", "debt", "saving", "invest"], type: "financial" as typeof problemType },
    { keywords: ["relationship", "breakup", "dating", "partner", "marriage", "friend"], type: "relationship" as typeof problemType },
    { keywords: ["career", "job", "interview", "work", "boss", "colleague", "promotion"], type: "practical" as typeof problemType },
  ]

  for (const { keywords, type } of typeMap) {
    if (keywords.some((kw) => lower.includes(kw))) {
      problemType = type
      break
    }
  }

  const categories = ["motivation", "mental health", "fitness", "finance", "relationships", "career", "sleep", "learning"]
  let category = "general"
  for (const cat of categories) {
    if (lower.includes(cat)) { category = cat; break }
  }

  return { urgency, category, problemType }
}
