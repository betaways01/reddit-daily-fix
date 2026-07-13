# Reddit API Application Form - RedditDailyFix

## Copy-Paste Answers for Reddit Developer Form

> These answers describe the app's **actual implemented behavior** (backend:
> Node.js + snoowrap). Keep them in sync with the code — Reddit's Responsible
> Builder Policy requires that you not misrepresent how or why you access
> Reddit data.

---

### **Reddit account name**
```
[INSERT YOUR REDDIT USERNAME HERE]
```

---

### **What benefit/purpose will the bot/app have for Redditors?**

```
RedditDailyFix helps people solve recurring daily challenges by surfacing community-tested solutions from relevant public subreddits. Users describe a challenge (e.g., motivation, fitness, budgeting) and the app retrieves highly upvoted, recent advice from trusted communities, always linking back to the original Reddit thread. It turns "search and scroll" into targeted problem-solving while driving engagement back to Reddit: every result is attributed to its source subreddit and links to the full discussion on reddit.com.
```

---

### **Provide a detailed description of what the Bot/App will be doing on the Reddit platform.**

```
RedditDailyFix performs READ-ONLY operations on public Reddit data. Exactly what it does per user search:

1. PROBLEM INPUT: The user types a daily challenge (max 200 characters), e.g. "I can't stay consistent with exercise".

2. SUBREDDIT MATCHING: The app matches the query to 3-5 relevant public subreddits using a local keyword dictionary. Optionally, the user's own query text (never any Reddit content) is sent to an LLM to suggest better subreddit matches. The user can review and adjust the selected subreddits before searching.

3. CONTENT RETRIEVAL (via the official Data API, using the snoowrap client):
   - Fetches up to 10 of the newest posts from each selected subreddit
   - Keeps only posts whose title/body match the user's keywords
   - Expands up to 5 top-level comment threads per matching post (depth 1)
   - Keeps only comments/posts with at least 50 upvotes and at least 30 characters
   - Skips anything marked [deleted] or [removed]

4. RANKING & DISPLAY: Results are ranked by upvotes and keyword relevance, capped at 8, and shown with: solution text, upvote count, source subreddit, post date, and a prominent link to the original Reddit thread. Author usernames are NOT displayed or stored — attribution is to the community, and full credit is one click away on Reddit itself.

5. CACHING & RATE RESPECT: Identical searches are served from a 5-minute cache to minimize API calls. The snoowrap client honors Reddit's rate-limit headers, our own inbound rate limiter caps client requests at 30/minute, and all requests carry a descriptive user agent identifying the app and operating account.

6. DELETION COMPLIANCE: Logged-in users may bookmark a solution. Saved items are re-checked against Reddit (at most once per 24 hours per item) and automatically purged if the source post/comment has been deleted or removed.

7. NO AI TRAINING: No Reddit content is ever sent to, or used to train, any AI/ML model. The only LLM usage is subreddit-name suggestion from the user's own query text.

ZERO INTRUSION: The app never posts, comments, votes, sends messages, or modifies anything on Reddit. If API credentials are absent (local development), the app shows locally generated placeholder results clearly labeled "Sample data — not from Reddit".
```

---

### **What is missing from Devvit that prevents building on that platform?**

```
Our app requires capabilities beyond Devvit's scope:

1. CROSS-SUBREDDIT SEARCH: We aggregate content across 3-5 subreddits per query. Devvit apps are scoped to a single-subreddit context.

2. EXTERNAL UI HOSTING: The app is a standalone web platform (not a subreddit widget), hosted on standard web infrastructure with its own frontend.

3. STANDALONE OPERATION: The app serves users independent of any subreddit membership. It authenticates to the Data API as a single dedicated script-type app account (OAuth2), used exclusively for this app's read-only functions.

Devvit is excellent for in-subreddit tools, but RedditDailyFix is an external aggregation service that directs users back to Reddit for the full discussions.
```

---

### **Provide a link to source code or platform that will access the API.**

```
GitHub Repository (public): https://github.com/betaways01/reddit-daily-fix
Live platform: https://dazzling-intuition-production-c3a0.up.railway.app
(currently running in clearly-labeled demo mode until API credentials are granted)

Repository contains:
- Frontend (React + Tailwind CSS)
- Backend (Node.js + Express + snoowrap)
- README with full documentation
- .env.example for API credentials (credentials are never committed)

The app is fully open-source and publicly available for community review.
```

---

### **What subreddits do you intend to use the bot/app in?**

```
READ-ONLY ACCESS to public self-improvement and lifestyle subreddits. The app's built-in matching dictionary contains ~85 public communities (the full list is in backend/src/services/subredditMatcher.ts in the open-source repo), spanning these categories:

MOTIVATION & PRODUCTIVITY: r/GetMotivated, r/productivity, r/DecidingToBeBetter, r/GetDisciplined
MENTAL HEALTH & WELLNESS: r/Anxiety, r/mentalhealth, r/depression, r/selfimprovement, r/Meditation
HABITS & RECOVERY: r/addiction, r/stopdrinking, r/StopSmoking, r/sleep, r/insomnia
FITNESS & HEALTH: r/fitness, r/loseit, r/running, r/bodyweightfitness, r/nutrition
LEARNING & SKILLS: r/learnprogramming, r/GetStudying, r/languagelearning, r/IWantToLearn
FINANCE & LIFESTYLE: r/personalfinance, r/budgetfood, r/frugal, r/minimalism
RELATIONSHIPS & SOCIAL: r/relationships, r/dating_advice, r/socialskills, r/MakeNewFriendsHere

Users may also direct a search at other public subreddits (up to 10 per query). Because several matched communities cover sensitive topics (mental health, addiction), the app deliberately does NOT display or store author usernames, does not profile or infer anything about individual Redditors, and purges saved content when the source is deleted or removed on Reddit.
```

---

### **If applicable, what username will you be operating this Bot/App under?**

```
[INSERT YOUR REDDIT USERNAME HERE]

A dedicated script-type app account used exclusively for this app's read-only API access (no mixed personal use). All requests authenticate via OAuth2 and carry the user agent "RedditDailyFix/1.0 (by /u/<username>)".
```

---

## 🔑 Key Talking Points for Approval

✅ **Community-First**: Every result links back to the original Reddit thread
✅ **Read-Only**: No posting, commenting, voting, messaging, or modifying content
✅ **Privacy-Respecting**: No author usernames displayed or stored; no profiling of Redditors
✅ **Deletion-Compliant**: Stored bookmarks are re-validated and purged when source content is deleted/removed on Reddit
✅ **No AI Training**: Reddit content is never sent to or used to train AI models
✅ **Rate-Respectful**: 5-minute result cache, rate-limit-aware client, descriptive user agent
✅ **Non-Commercial**: Free, no ads, no monetization
✅ **Open Source**: Code available for Reddit review

---

## 📋 Submission Checklist

Before submitting the form:

- [ ] Create/choose the dedicated Reddit account for the app
- [x] Public GitHub repo: https://github.com/betaways01/reddit-daily-fix
- [x] Live deployment: https://dazzling-intuition-production-c3a0.up.railway.app
- [ ] Replace `[INSERT YOUR REDDIT USERNAME HERE]` placeholders with the app account's username
- [ ] Review Reddit Data API Terms: https://www.reddit.com/dev/api
- [ ] Read the Responsible Builder Policy: https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy
- [ ] Verify these answers still match the code (search flow, filters, retention)
- [ ] Create `.env` with credentials after approval (never commit to GitHub)
