# 🚀 RedditDailyFix: MVP Development Prompt

## Project Overview
**RedditDailyFix** is a web application that helps people solve recurring daily challenges by intelligently aggregating community-tested solutions from Reddit. Users describe their problem, and the app retrieves the most upvoted, practical, and recent solutions from relevant subreddits—democratizing access to Reddit's collective wisdom.

---

## 🎯 Mission Statement
Help people overcome daily challenges (anxiety, procrastination, fitness, budgeting, learning) by surfacing real, proven solutions from communities that have already solved them. Give users confidence that their problem has been solved by others—and here's how.

---

## 📋 MVP Feature Set

### Core Features (Must-Have for MVP)
1. **Problem Input**
   - Text input field where users describe their challenge (e.g., "I struggle to stay motivated to exercise")
   - Clear, conversational placeholder text
   - 1-200 character limit

2. **Smart Subreddit Search**
   - Automatically identify 3-5 most relevant subreddits based on problem keywords
   - Display identified subreddits to user with brief descriptions
   - Allow user to add/remove subreddits before search
   - Examples: "anxiety" → r/Anxiety, r/mentalhealth, r/stress | "fitness" → r/fitness, r/loseit, r/bodyweightfitness

3. **Reddit API Integration (Read-Only)**
   - Search across selected subreddits for relevant posts
   - Fetch top posts from last 30 days
   - Extract top comments (solutions) from matching posts
   - Filter by: upvotes (minimum 50+), recency, relevance to problem keywords

4. **Results Display**
   - Show top 5-8 solutions ranked by relevance
   - For each solution, display:
     - **Solution Text** (top comment or post excerpt)
     - **Upvotes** (credibility indicator)
     - **Subreddit** (source community)
     - **Original Thread Link** (clickable, opens Reddit)
     - **Date Posted** (recency indicator)
     - **Author Username** (optional, shows who shared it)

5. **User-Friendly UI**
   - Clean, minimal design (inspired by Reddit's simplicity)
   - Mobile-responsive
   - One-page app (no navigation clutter)
   - Loading states while fetching from Reddit API
   - Error handling (rate limits, invalid searches)

6. **Search History (Bonus - LocalStorage)**
   - Save last 5 searches in browser localStorage
   - Allow users to re-run previous searches
   - Clear history option

---

## 🛠️ Tech Stack Recommendation

### Frontend
- **React** (Next.js optional for future scaling)
- **Tailwind CSS** (for styling)
- **Axios** (HTTP requests)
- **React Icons** (for UI elements)

### Backend
- **Node.js + Express.js** (lightweight API wrapper)
- **PRAW.js** or **Snoowrap** (Reddit API wrapper for JavaScript)
- **dotenv** (environment variables for API credentials)
- **CORS** (enable frontend requests)

### Deployment
- **Frontend**: Vercel, Netlify, or GitHub Pages
- **Backend**: Heroku, Railway, or Render
- **Database**: None required for MVP (optional: caching later)

---

## 📡 Reddit API Integration Details

### Authentication
- Use Reddit OAuth2 or personal use script authentication
- Credentials stored in `.env` file (never committed to repo)
- Request type: Personal Use Script
- Scopes needed: `read` only

### API Calls Required
1. **Search Posts**: `GET /api/search`
   - Parameters: query (subreddit), problem keywords
   - Returns: top posts from past 30 days

2. **Get Comments**: `GET /r/{subreddit}/comments/{thread_id}`
   - Fetch top 10 comments (these are the solutions)
   - Filter by score > 50

### Rate Limiting
- Reddit API allows 60 requests/minute
- Implement request queuing if needed
- Show friendly error: "Please wait a moment before searching again"

---

## 🎨 UI/UX Requirements

### Home Screen
- Large, centered search box with placeholder: "What daily challenge are you facing?"
- Example tags below search: #motivation #anxiety #fitness #learning #budget
- Subtle Reddit logo/branding (red accent color)

### Search Flow
1. User types problem
2. **Loading state** → "Finding solutions..."
3. Show identified subreddits (user can adjust)
4. Show "Search" button
5. **Loading state** → "Retrieving solutions from the community..."
6. Display results

### Results Screen
- Each solution displayed in a card format:
  ```
  ┌─────────────────────────────────┐
  │ ⬆️ 1.2K upvotes | r/fitness     │
  │ "Start with 10 pushups daily..." │
  │ Posted 5 days ago by @username  │
  │ [→ Read Full Thread on Reddit]  │
  └─────────────────────────────────┘
  ```
- Sticky header to re-search
- "More solutions" button (load next batch)

### Mobile
- Full-width search box
- Stack solution cards vertically
- Touch-friendly button sizes (48px min)
- Readable font sizes (16px minimum)

---

## 📁 Project Structure
```
reddit-daily-fix/
├── frontend/                    # React app
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBox.jsx
│   │   │   ├── SubredditSelector.jsx
│   │   │   ├── SolutionCard.jsx
│   │   │   └── ResultsList.jsx
│   │   ├── pages/
│   │   │   └── Home.jsx
│   │   ├── services/
│   │   │   └── api.js          # Calls backend
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── .env.example
│
├── backend/                     # Node.js API
│   ├── routes/
│   │   └── search.js           # /api/search endpoint
│   ├── services/
│   │   └── redditService.js    # PRAW wrapper logic
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── README.md
├── .gitignore
└── DEPLOYMENT.md
```

---

## 🔑 Key Implementation Details

### Subreddit Mapping Logic
Create a keyword-to-subreddit mapping:
```
"motivation" → [r/GetMotivated, r/productivity, r/DecidingToBeBetter]
"anxiety" → [r/Anxiety, r/mentalhealth, r/socialanxiety]
"exercise" → [r/fitness, r/loseit, r/running]
"budget" → [r/personalfinance, r/budgetfood, r/frugal]
"sleep" → [r/sleep, r/insomnia, r/GetOutOfBed]
"learning" → [r/learnprogramming, r/GetStudying, r/languagelearning]
```

### Solution Quality Filter
Only show comments/posts with:
- Upvotes ≥ 50 (community validation)
- Length ≥ 30 characters (substantive)
- Not deleted/removed
- Recency: within 6 months (unless highly upvoted)

### Error Handling
- Rate limit hit → "Searching Reddit is busy. Try again in 30 seconds."
- Invalid search → "Couldn't find solutions for that. Try different keywords."
- API down → "Reddit temporarily unavailable. Please try again."

---

## ✅ MVP Success Criteria

### Functional Requirements
- ✅ Search box accepts user input
- ✅ Identifies relevant subreddits automatically
- ✅ Fetches posts from Reddit API
- ✅ Displays top solutions in readable format
- ✅ Links back to original Reddit threads
- ✅ Works on mobile and desktop
- ✅ Handles errors gracefully
- ✅ Shows loading states

### Code Quality
- ✅ Clean, readable, well-commented code
- ✅ No API credentials in repo (use .env)
- ✅ CORS properly configured
- ✅ Basic rate-limit handling
- ✅ Response time < 3 seconds

### User Experience
- ✅ Can complete a full search in <5 seconds
- ✅ Results are relevant and helpful
- ✅ UI is intuitive (no instructions needed)
- ✅ Mobile-friendly layout

---

## 🚀 Deployment Instructions

### Frontend (Vercel)
```bash
npm install -g vercel
vercel login
vercel
```

### Backend (Render.com)
- Connect GitHub repo
- Set environment variables: `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET`
- Deploy on push

### Reddit API Credentials
1. Go to https://www.reddit.com/prefs/apps
2. Create "personal use script" app
3. Get: Client ID, Client Secret
4. Add to `.env` file

---

## 📝 README Content (to include in repo)

### Title
**RedditDailyFix** - Solve Your Daily Challenges With Community-Tested Solutions

### Description
RedditDailyFix helps you overcome recurring problems by surfacing the best solutions from Reddit communities. Instead of scrolling for hours, describe your challenge and we'll find proven strategies that worked for others.

### Features
- 🔍 Intelligent problem-to-subreddit matching
- ⬆️ Solutions ranked by community validation (upvotes)
- 🔗 Direct links to full Reddit discussions
- 📱 Mobile-friendly design
- ⚡ Fast, read-only API access

### Use Cases
- Struggling with morning motivation? Find strategies from r/GetMotivated
- Dealing with anxiety? Discover techniques from r/Anxiety and r/mentalhealth
- Can't stick to fitness goals? See what worked in r/fitness
- Budgeting on a shoestring? Learn from r/personalfinance

### Getting Started
1. Visit [app-url]
2. Type your challenge
3. Review suggested solutions
4. Click to read full Reddit threads

### Tech Stack
- Frontend: React, Tailwind CSS
- Backend: Node.js, Express, PRAW.js
- API: Reddit Official API

### License
MIT

---

## 🎯 Future Enhancements (Post-MVP)

- User accounts & saved solutions
- Search filters (date range, upvote minimum)
- Solution discussion (comments within app)
- AI summary of solutions
- Mobile app (React Native)
- Trending challenges dashboard
- Solution templates for common problems

---

## ⚠️ Important Notes

1. **Read-Only API**: Our app ONLY reads public Reddit data. No posting, commenting, or voting.
2. **Data Privacy**: We don't store user data or search queries (unless they opt-in to save history).
3. **Reddit Terms**: App complies with Reddit API terms—it's a helpful tool for users to discover solutions.
4. **Rate Limiting**: Respects Reddit's rate limits (60 requests/minute).
5. **Transparency**: Users always see the Reddit source and original thread link.

---

## 📞 Support
For issues or questions, refer to:
- Reddit API Docs: https://www.reddit.com/dev/api
- PRAW Documentation: https://praw.readthedocs.io/
- This project's GitHub Issues

---

**Ready to build. Let's help people solve their problems. 🚀**
