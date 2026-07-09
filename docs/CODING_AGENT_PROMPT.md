# 🤖 COMPLETE CODING AGENT PROMPT: Build RedditDailyFix MVP

Copy and paste this entire prompt to Claude, ChatGPT, or any AI coding agent.

---

## YOUR MISSION

Build a working **Reddit Problem-Solution Matcher** web app called **RedditDailyFix** that helps people solve daily challenges by aggregating real, community-tested solutions from Reddit.

**Core concept**: User types problem → App finds relevant subreddits → Fetches top solutions → Displays ranked by upvotes → Links back to original Reddit threads.

---

## REQUIREMENTS

### Phase 1: Project Setup
1. Create full project structure (backend + frontend)
2. Initialize Node.js backend with Express
3. Initialize React frontend (create-react-app)
4. Install all necessary dependencies
5. Set up environment variables (.env files)

### Phase 2: Backend (Node.js + Express)

**File: `backend/server.js`**
- Create Express server on port 5000
- Enable CORS for frontend requests
- Setup basic error handling
- Mount search routes

**File: `backend/services/redditService.js`**
- Use Snoowrap library to authenticate with Reddit API
- Create function `findSubreddits(problem)` that:
  - Takes user's problem description
  - Uses keyword matching to identify 3-5 relevant subreddits
  - Returns array of subreddit names
  
  Example mapping:
  ```
  "anxiety" → ['Anxiety', 'mentalhealth', 'socialanxiety']
  "exercise" → ['fitness', 'loseit', 'running']
  "motivation" → ['GetMotivated', 'productivity', 'DecidingToBeBetter']
  "budget" → ['personalfinance', 'budgetfood', 'frugal']
  "sleep" → ['sleep', 'insomnia', 'GetOutOfBed']
  "learn" → ['learnprogramming', 'GetStudying', 'languagelearning']
  "procrastination" → ['productivity', 'GetDisciplined', 'DecidingToBeBetter']
  ```

- Create function `getSolutions(problem, subreddits)` that:
  - Queries specified subreddits for posts from last 30 days
  - Filters posts by keyword relevance
  - Extracts top comments (solutions) from matching posts
  - Filters comments by: score ≥ 50, length ≥ 30 chars
  - Returns array of solutions with:
    - `text`: comment/solution text
    - `upvotes`: score/upvote count
    - `subreddit`: source community
    - `threadUrl`: link to original post
    - `threadTitle`: title of original post
    - `author`: username who posted
    - `date`: date posted
  - Sorts by upvotes (descending)
  - Returns top 8 results

**File: `backend/routes/search.js`**
- POST `/api/search` endpoint that:
  - Accepts `{ problem, subreddits }` in request body
  - Validates problem input (required, max 200 chars)
  - Auto-identifies subreddits if not provided
  - Calls getSolutions()
  - Returns JSON response with solutions array
  - Handles errors gracefully (rate limits, invalid searches)

- POST `/api/suggest-subreddits` endpoint that:
  - Accepts `{ problem }` in request body
  - Returns suggested subreddits for that problem

**Environment Variables** (backend/.env):
```
REDDIT_CLIENT_ID=your_client_id
REDDIT_CLIENT_SECRET=your_client_secret
REDDIT_USERNAME=your_reddit_username
REDDIT_PASSWORD=your_reddit_password
PORT=5000
```

### Phase 3: Frontend (React + Tailwind CSS)

**File: `frontend/src/App.jsx`**
- Main app component with:
  - State for: solutions, loading, problem description, search history
  - Header with title "RedditDailyFix" and tagline
  - Search component
  - Results display component
  - Error handling display

**File: `frontend/src/components/SearchBox.jsx`**
- Input field with placeholder: "What daily challenge are you facing?"
- Search button
- Disabled state while loading
- OnSubmit handler calls backend `/api/search`
- Loading state shows: "Searching..."

**File: `frontend/src/components/SolutionCard.jsx`**
- Card component that displays single solution with:
  - Subreddit name (red, bold)
  - Upvote count
  - Date posted
  - Solution text (truncated to 250 chars with "...")
  - Author username
  - "→ Read Full Thread" link (opens Reddit in new tab)
  - Hover effect with shadow

**File: `frontend/src/components/ResultsList.jsx`**
- Displays list of solution cards
- Shows problem title: `Solutions for: "{problem}"`
- Shows count: `Found X solutions from Reddit communities`
- Loading state: "Finding solutions from the community..."
- Empty state: "No solutions found. Try different keywords."
- Maps over solutions array, renders SolutionCard for each

**Styling: `frontend/src/index.css`**
- Import Tailwind CSS directives
- Custom fonts (system fonts)
- Clean, minimal design

**Environment Variables** (frontend/.env):
```
REACT_APP_API_URL=http://localhost:5000
```

### Phase 4: UI/UX Details

**Design Principles**:
- Reddit-inspired (red accent color #FF4500)
- Minimal, clean interface
- Mobile-first responsive design
- No unnecessary animations
- Clear hierarchy and spacing

**Layout**:
- Header centered at top with title + tagline
- Search box centered below (max-width: 2xl)
- Results stack vertically below
- All content max-width for readability

**Colors**:
- Primary: Red (#FF4500) - for Reddit branding
- Background: Light (white, light red tint)
- Text: Dark gray (#1F2937)
- Borders: Light gray (#D1D5DB)

**Mobile Responsive**:
- Search box full width with margins
- Solution cards stack vertically
- Touch-friendly button sizes (48px minimum)
- Font sizes readable on small screens (16px minimum)

### Phase 5: Error Handling & Edge Cases

**Handle these scenarios**:
1. **Empty search**: Show validation message
2. **No results found**: "Couldn't find solutions for that. Try different keywords."
3. **Reddit API rate limited**: "Searching is busy. Try again in 30 seconds."
4. **Network error**: "Connection error. Please check your internet."
5. **Invalid Reddit credentials**: Log error, don't expose to user
6. **Subreddit doesn't exist**: Skip, try next one
7. **Comments deleted**: Filter out, don't show
8. **Post with no good comments**: Don't show in results

---

## TECH STACK

**Backend**:
- Node.js + Express.js
- Snoowrap (Reddit API wrapper)
- dotenv (environment variables)
- cors (cross-origin requests)

**Frontend**:
- React 18
- Tailwind CSS (styling)
- Axios (HTTP requests)
- React Icons (optional, for UI polish)

**APIs**:
- Reddit Official API (OAuth2 or personal use script)

---

## CODE QUALITY REQUIREMENTS

✅ **Must have**:
- No hardcoded credentials (use .env)
- Proper error handling (try/catch)
- Loading states while fetching
- Comments explaining complex logic
- Mobile-responsive design
- Works without errors (test before submitting)

✅ **Nice to have**:
- Search history saved to localStorage
- Keyboard support (Enter to search)
- Accessible semantic HTML
- Performance optimized

---

## TESTING CHECKLIST

Before marking complete, test:
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Search for "anxiety" → returns solutions
- [ ] Search for "fitness" → returns solutions
- [ ] Search for "motivation" → returns solutions
- [ ] Results show upvotes, date, author
- [ ] Click "Read Full Thread" → opens Reddit
- [ ] Loading states display while fetching
- [ ] Error message shows for invalid search
- [ ] Mobile view looks correct (no horizontal scroll)
- [ ] Can search multiple times
- [ ] No API errors in console

---

## DELIVERABLES

When complete, provide:

1. **Complete backend code** (`backend/` folder)
2. **Complete frontend code** (`frontend/` folder)
3. **Updated package.json** files with all dependencies
4. **.env.example** files showing required variables
5. **Instructions** for running locally:
   ```bash
   cd backend && npm install && npm run dev
   cd frontend && npm install && npm start
   ```
6. **Brief README** explaining what was built

---

## IMPORTANT NOTES

- **Reddit API Setup**: User must have Reddit API credentials. They'll get these after applying at https://www.reddit.com/r/modnews/
- **Read-Only**: Only read public Reddit data. No posting, commenting, or modifying content.
- **Rate Limiting**: Reddit allows 60 requests/minute. Respect this.
- **Transparency**: Always link back to original Reddit threads.
- **Privacy**: Don't log or store user search queries.

---

## STRETCH GOALS (If ahead of schedule)

- Add search history saved to localStorage with ability to re-run
- Show which problem keywords matched which subreddits
- Add filters (date range, minimum upvotes)
- Add loading skeleton screens instead of plain text
- Add dark mode toggle
- Add "copy solution text" button

---

## SUCCESS CRITERIA

The app is complete when:
✅ User can search for a problem  
✅ App identifies relevant subreddits  
✅ App fetches and displays top solutions  
✅ Each solution shows upvotes, date, author  
✅ Solutions link to original Reddit threads  
✅ App works on mobile and desktop  
✅ No errors in console  
✅ Completes search in <3 seconds  

---

**BUILD THIS AND YOU'LL HAVE A WORKING APP THAT HELPS PEOPLE SOLVE REAL PROBLEMS. LET'S GO! 🚀**
