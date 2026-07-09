# 🚀 RedditDailyFix: Quick Start Build Guide

**Goal**: Build working MVP in 1-2 days with minimal setup

---

## Phase 1: Setup (30 minutes)

### 1. Create Reddit API Credentials
```bash
# 1. Go to: https://www.reddit.com/prefs/apps
# 2. Click "Create an App"
# 3. Select "Personal Use Script"
# 4. Fill in:
#    - Name: "RedditDailyFix"
#    - Description: "Problem-solving solution aggregator"
# 5. Copy:
#    - Client ID (shown under app name)
#    - Client Secret
#    - Your Reddit username
#    - Your Reddit password
```

### 2. Create Project Structure
```bash
mkdir reddit-daily-fix
cd reddit-daily-fix

# Frontend
npx create-react-app frontend
cd frontend
npm install axios tailwindcss -D
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
cd ..

# Backend
mkdir backend
cd backend
npm init -y
npm install express cors dotenv snoowrap
npm install -D nodemon
cd ..
```

### 3. Setup Environment Variables
**backend/.env**
```
REDDIT_CLIENT_ID=your_client_id_here
REDDIT_CLIENT_SECRET=your_client_secret_here
REDDIT_USERNAME=your_reddit_username
REDDIT_PASSWORD=your_reddit_password
PORT=5000
```

**frontend/.env**
```
REACT_APP_API_URL=http://localhost:5000
```

---

## Phase 2: Backend (1 hour)

### backend/server.js
```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const searchRoutes = require('./routes/search');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', searchRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
```

### backend/services/redditService.js
```javascript
const Snoowrap = require('snoowrap');

const reddit = new Snoowrap({
  userAgent: 'RedditDailyFix/1.0',
  clientId: process.env.REDDIT_CLIENT_ID,
  clientSecret: process.env.REDDIT_CLIENT_SECRET,
  username: process.env.REDDIT_USERNAME,
  password: process.env.REDDIT_PASSWORD,
});

// Keyword to subreddit mapping
const SUBREDDIT_MAP = {
  'motivation': ['GetMotivated', 'productivity', 'DecidingToBeBetter'],
  'anxiety': ['Anxiety', 'mentalhealth', 'socialanxiety'],
  'exercise': ['fitness', 'loseit', 'running'],
  'motivation': ['GetMotivated', 'productivity', 'GetDisciplined'],
  'sleep': ['sleep', 'insomnia', 'GetOutOfBed'],
  'budget': ['personalfinance', 'budgetfood', 'frugal'],
  'learn': ['learnprogramming', 'GetStudying', 'IWantToLearn'],
  'procrastination': ['productivity', 'GetDisciplined', 'DecidingToBeBetter'],
  'fitness': ['fitness', 'loseit', 'bodyweightfitness'],
  'motivation': ['GetMotivated', 'productivity'],
};

// Find relevant subreddits based on keywords
function findSubreddits(problem) {
  const keywords = problem.toLowerCase().split(' ');
  const subreddits = new Set();
  
  keywords.forEach(keyword => {
    if (SUBREDDIT_MAP[keyword]) {
      SUBREDDIT_MAP[keyword].forEach(sub => subreddits.add(sub));
    }
  });

  return Array.from(subreddits).length > 0 
    ? Array.from(subreddits).slice(0, 5)
    : ['productivity', 'GetMotivated', 'DecidingToBeBetter'];
}

// Fetch solutions from subreddits
async function getSolutions(problem, subreddits) {
  const solutions = [];
  const keywords = problem.toLowerCase().split(' ');

  for (const subreddit of subreddits) {
    try {
      const posts = await reddit.getSubreddit(subreddit)
        .getNew({ limit: 10 });

      for (const post of posts) {
        // Filter by relevance
        const postText = (post.title + ' ' + post.selftext).toLowerCase();
        if (keywords.some(kw => postText.includes(kw))) {
          const comments = await post.expandReplies({ limit: 5 });

          comments.forEach(comment => {
            if (comment.score > 50 && comment.body.length > 30) {
              solutions.push({
                text: comment.body,
                upvotes: comment.score,
                subreddit: subreddit,
                threadUrl: `https://reddit.com${post.permalink}`,
                threadTitle: post.title,
                author: comment.author?.name || 'Unknown',
                date: new Date(comment.created_utc * 1000).toLocaleDateString(),
              });
            }
          });
        }
      }
    } catch (error) {
      console.log(`Error fetching from r/${subreddit}:`, error.message);
    }
  }

  // Sort by upvotes (credibility)
  return solutions.sort((a, b) => b.upvotes - a.upvotes).slice(0, 8);
}

module.exports = { findSubreddits, getSolutions };
```

### backend/routes/search.js
```javascript
const express = require('express');
const { findSubreddits, getSolutions } = require('../services/redditService');
const router = express.Router();

router.post('/search', async (req, res) => {
  try {
    const { problem, subreddits } = req.body;

    if (!problem) {
      return res.status(400).json({ error: 'Problem description required' });
    }

    // Auto-identify subreddits if not provided
    const selectedSubreddits = subreddits || findSubreddits(problem);

    // Fetch solutions
    const solutions = await getSolutions(problem, selectedSubreddits);

    res.json({
      success: true,
      problem: problem,
      subreddits: selectedSubreddits,
      solutions: solutions,
      count: solutions.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint to get suggested subreddits
router.post('/suggest-subreddits', (req, res) => {
  const { problem } = req.body;
  const { findSubreddits } = require('../services/redditService');
  
  const suggested = findSubreddits(problem);
  res.json({ subreddits: suggested });
});

module.exports = router;
```

**package.json scripts**
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

---

## Phase 3: Frontend (1 hour)

### frontend/src/components/SearchBox.jsx
```jsx
import React, { useState } from 'react';

export default function SearchBox({ onSearch, loading }) {
  const [input, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSearch(input);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto mb-8">
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setValue(e.target.value)}
          placeholder="What daily challenge are you facing?"
          className="flex-1 px-6 py-4 rounded-full border-2 border-gray-300 focus:outline-none focus:border-red-500 text-lg"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-4 bg-red-500 text-white rounded-full font-bold hover:bg-red-600 disabled:bg-gray-400 transition"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>
    </form>
  );
}
```

### frontend/src/components/SolutionCard.jsx
```jsx
import React from 'react';

export default function SolutionCard({ solution }) {
  const truncate = (text, length = 200) => {
    return text.length > length ? text.substring(0, length) + '...' : text;
  };

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-6 mb-4 hover:shadow-lg transition">
      <div className="flex justify-between items-start mb-3">
        <div>
          <span className="text-red-500 font-bold text-sm">r/{solution.subreddit}</span>
          <p className="text-gray-500 text-xs mt-1">⬆️ {solution.upvotes} upvotes • {solution.date}</p>
        </div>
      </div>
      
      <p className="text-gray-800 mb-4 leading-relaxed">
        {truncate(solution.text, 250)}
      </p>

      <div className="flex gap-3">
        <a
          href={solution.threadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-red-500 font-bold hover:underline text-sm"
        >
          → Read Full Thread
        </a>
        <span className="text-gray-400 text-xs">by u/{solution.author}</span>
      </div>
    </div>
  );
}
```

### frontend/src/components/ResultsList.jsx
```jsx
import React from 'react';
import SolutionCard from './SolutionCard';

export default function ResultsList({ solutions, loading, problem }) {
  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 text-lg">Finding solutions from the community...</p>
      </div>
    );
  }

  if (!solutions || solutions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No solutions found. Try different keywords.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Solutions for: <span className="text-red-500">"{problem}"</span>
      </h2>
      <p className="text-gray-600 mb-8">
        Found <strong>{solutions.length}</strong> solutions from Reddit communities
      </p>
      
      {solutions.map((solution, idx) => (
        <SolutionCard key={idx} solution={solution} />
      ))}
    </div>
  );
}
```

### frontend/src/App.jsx
```jsx
import React, { useState } from 'react';
import SearchBox from './components/SearchBox';
import ResultsList from './components/ResultsList';
import axios from 'axios';

function App() {
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState('');

  const handleSearch = async (problemText) => {
    setLoading(true);
    setProblem(problemText);
    setSolutions([]);

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/search`,
        { problem: problemText }
      );
      setSolutions(response.data.solutions || []);
    } catch (error) {
      console.error('Search error:', error);
      alert('Error searching. Check console.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 to-white">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-3">RedditDailyFix</h1>
          <p className="text-xl text-gray-600">
            Solve your daily challenges with community-tested solutions
          </p>
        </div>

        {/* Search */}
        <SearchBox onSearch={handleSearch} loading={loading} />

        {/* Results */}
        <ResultsList solutions={solutions} loading={loading} problem={problem} />
      </div>
    </div>
  );
}

export default App;
```

### frontend/src/index.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
}
```

---

## Phase 4: Run & Test (30 minutes)

### Terminal 1: Start Backend
```bash
cd backend
npm run dev
# ✅ Server running on port 5000
```

### Terminal 2: Start Frontend
```bash
cd frontend
npm start
# ✅ App opens on http://localhost:3000
```

### Test Cases
```
1. Search "anxiety" → Should find r/Anxiety solutions
2. Search "fitness motivation" → Should find r/fitness solutions
3. Click "Read Full Thread" → Should open Reddit in new tab
4. Check upvotes visible → Should see credibility indicators
5. Mobile view → Should stack vertically
```

---

## Phase 5: Deploy (Optional - 15 minutes)

### Deploy Frontend (Vercel)
```bash
cd frontend
npm install -g vercel
vercel
```

### Deploy Backend (Render.com)
1. Push `backend/` to GitHub
2. Connect GitHub to Render.com
3. Add environment variables in Render dashboard
4. Deploy

---

## 🎯 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| 401 Reddit Auth Error | Check CLIENT_ID, CLIENT_SECRET, username, password in .env |
| CORS Error | Backend server.js has `cors()` enabled |
| No solutions found | Check if keywords in SUBREDDIT_MAP—add more mappings |
| Rate limit hit | Wait 60 seconds before retrying (Reddit API limit) |
| Frontend won't load | Check `REACT_APP_API_URL` matches backend URL |

---

## 📦 Final Directory Structure
```
reddit-daily-fix/
├── backend/
│   ├── services/redditService.js
│   ├── routes/search.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBox.jsx
│   │   │   ├── SolutionCard.jsx
│   │   │   └── ResultsList.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── index.js
│   ├── package.json
│   └── .env
├── README.md
├── .gitignore
└── package.json (root)
```

---

## ✅ MVP Complete Checklist

- [ ] Backend accepts POST requests
- [ ] Reddit API credentials working
- [ ] Frontend renders without errors
- [ ] Can search and get results
- [ ] Results show upvotes, subreddit, date
- [ ] Links to Reddit threads work
- [ ] Mobile view looks good
- [ ] Handles errors gracefully

---

**You're ready to build! 2 hours from zero to working MVP. Let's go! 🚀**
