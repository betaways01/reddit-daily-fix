# RedditDailyFix

Solve daily challenges with community-tested solutions from Reddit.

Users describe a recurring challenge ("I can't stay consistent with exercise", "morning motivation") and the app surfaces highly upvoted, recent advice from relevant public subreddits — always linking back to the original Reddit thread for full context.

**Live app:** https://dazzling-intuition-production-c3a0.up.railway.app

> ⚠️ Until Reddit API credentials are granted and configured, the app runs in
> demo mode and shows locally generated placeholder results, clearly labeled
> "Sample data — not from Reddit".

## How it works

1. **Problem input** — the user types a challenge (max 200 characters).
2. **Subreddit matching** — the query is matched to 3–5 relevant public subreddits from a built-in dictionary of ~85 self-improvement/lifestyle communities ([subredditMatcher.ts](backend/src/services/subredditMatcher.ts)). Optionally, the user's own query text (never Reddit content) is sent to an LLM for better matches. The user can adjust the selection.
3. **Retrieval** — via the official Reddit Data API (snoowrap): up to 10 newest posts per selected subreddit, keyword-filtered, with up to 5 top-level comment threads expanded per matching post. Only content with ≥50 upvotes and ≥30 characters is kept; `[deleted]`/`[removed]` content is skipped.
4. **Results** — ranked by upvotes + keyword relevance, capped at 8, each showing the solution text, upvote count, source subreddit, date, and a prominent link to the original thread on Reddit.

## Responsible Builder Policy compliance

This app is designed around [Reddit's Responsible Builder Policy](https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy):

- **Read-only.** No posting, commenting, voting, messaging, or modifying anything on Reddit.
- **Community-first.** Every result links back to its original Reddit thread.
- **Privacy-respecting.** Author usernames are never displayed or stored. No profiling or inference about individual Redditors — attribution is to the community.
- **Deletion-compliant.** Bookmarked solutions store the Reddit fullname of their source and are re-checked against Reddit (at most once per 24h per item); copies are purged automatically when the source post/comment is deleted or removed.
- **No AI training.** Reddit content is never sent to or used to train any AI/ML model. The only LLM usage is subreddit-name suggestion from the user's own query text.
- **Rate-respectful.** Identical searches are served from a 5-minute cache; the API client honors Reddit's rate-limit headers; inbound requests are capped at 30/minute; all requests carry a descriptive user agent (`RedditDailyFix/1.0 (by /u/<username>)`).
- **Non-commercial.** Free to use, no ads, no monetization.

## Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend  | Node.js, Express, TypeScript, snoowrap |
| Storage  | SQLite (users, bookmarks, search history), Redis or in-memory cache |
| Deploy   | Railway (single service: Express serves the built frontend + API) |

## Local development

```bash
npm install

# configure the backend
cp backend/.env.example backend/.env   # add Reddit API credentials when granted

# run frontend (:5173) + backend (:5001) together
npm run dev
```

Without Reddit credentials the app runs in clearly-labeled demo mode, so you can develop against it immediately.

Optional environment variables (see [backend/.env.example](backend/.env.example)): `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` for AI subreddit matching, `REDIS_URL` for shared caching, `DATABASE_PATH`, `CORS_ORIGIN`.

## Tests

```bash
npm run typecheck   # both workspaces
npm test --workspace=backend
npm test --workspace=frontend
```

## Deployment (Railway)

[railway.json](railway.json) builds the frontend and starts the backend, which serves the static frontend and the API from one service. Set the Reddit/AI credentials as Railway environment variables. Note: attach a Railway volume for `DATABASE_PATH` if user accounts/bookmarks should survive redeploys.

## License

[MIT](LICENSE)
