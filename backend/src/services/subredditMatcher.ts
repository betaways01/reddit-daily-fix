interface SubredditMap {
  [keyword: string]: string[]
}

const SUBREDDIT_MAP: SubredditMap = {
  motivation: ["GetMotivated", "productivity", "DecidingToBeBetter", "GetDisciplined"],
  anxiety: ["Anxiety", "mentalhealth", "socialanxiety", "stress"],
  exercise: ["fitness", "loseit", "running", "bodyweightfitness"],
  fitness: ["fitness", "loseit", "bodyweightfitness", "running"],
  workout: ["fitness", "bodyweightfitness", "loseit", "gainit"],
  diet: ["loseit", "nutrition", "HealthyFood", "EatCheapAndHealthy"],
  sleep: ["sleep", "insomnia", "GetOutOfBed", "BedBros"],
  insomnia: ["sleep", "insomnia", "GetOutOfBed"],
  budget: ["personalfinance", "budgetfood", "frugal", "EatCheapAndHealthy"],
  money: ["personalfinance", "frugal", "povertyfinance", "FinancialPlanning"],
  finance: ["personalfinance", "FinancialPlanning", "investing", "povertyfinance"],
  learn: ["learnprogramming", "GetStudying", "IWantToLearn", "languagelearning"],
  learning: ["learnprogramming", "GetStudying", "languagelearning", "IWantToLearn"],
  study: ["GetStudying", "learnprogramming", "productivity", "college"],
  procrastination: ["productivity", "GetDisciplined", "DecidingToBeBetter", "ADHD"],
  productivity: ["productivity", "GetMotivated", "GetDisciplined", "selfimprovement"],
  focus: ["productivity", "GetDisciplined", "ADHD", "Meditation"],
  depression: ["depression", "mentalhealth", "selfimprovement", "DecidingToBeBetter"],
  stress: ["stress", "mentalhealth", "Meditation", "Anxiety"],
  meditation: ["Meditation", "Mindfulness", "Buddhism", "selfimprovement"],
  mindfulness: ["Mindfulness", "Meditation", "selfimprovement", "mentalhealth"],
  relationship: ["relationship_advice", "relationships", "dating_advice", "socialskills"],
  social: ["socialskills", "socialanxiety", "DecidingToBeBetter", "selfimprovement"],
  confidence: ["selfimprovement", "socialskills", "DecidingToBeBetter", "confidence"],
  career: ["careerguidance", "jobs", "cscareerquestions", "resumes"],
  job: ["jobs", "careerguidance", "resumes", "cscareerquestions"],
  coding: ["learnprogramming", "cscareerquestions", "webdev", "programming"],
  programming: ["learnprogramming", "programming", "webdev", "cscareerquestions"],
  writing: ["writing", "KeepWriting", "writingprompts", "Journaling"],
  reading: ["books", "suggestmeabook", "literature", "bookclub"],
  habit: ["selfimprovement", "GetDisciplined", "productivity", "DecidingToBeBetter"],
  discipline: ["GetDisciplined", "productivity", "selfimprovement", "DecidingToBeBetter"],
  addiction: ["addiction", "StopSmoking", "stopdrinking", "NoFap"],
  health: ["HealthyFood", "fitness", "nutrition", "loseit"],
  cooking: ["cooking", "EatCheapAndHealthy", "budgetfood", "recipes"],
  organization: ["declutter", "organization", "simpleliving", "minimalism"],
  minimalism: ["minimalism", "simpleliving", "declutter", "anticonsumption"],
  happiness: ["selfimprovement", "DecidingToBeBetter", "mentalhealth", "GetMotivated"],
  loneliness: ["loneliness", "socialskills", "mentalhealth", "MakeNewFriendsHere"],
  breakup: ["BreakUps", "relationship_advice", "selfimprovement", "ExNoContact"],
  parenting: ["parenting", "Parenting", "daddit", "Mommit"],
  pet: ["dogs", "cats", "Pets", "puppy101"],
  travel: ["travel", "solotravel", "backpacking", "onebag"],
  creative: ["ArtistLounge", "learntodraw", "writing", "WeAreTheMusicMakers"],
}

const SUBREDDIT_DESCRIPTIONS: Record<string, string> = {
  GetMotivated: "Inspirational content to help you stay motivated",
  productivity: "Tips and tools for getting things done",
  DecidingToBeBetter: "Self-improvement and personal growth",
  GetDisciplined: "Building self-discipline and breaking bad habits",
  Anxiety: "Support community for anxiety management",
  mentalhealth: "General mental health support and resources",
  socialanxiety: "Overcoming social anxiety challenges",
  stress: "Managing and reducing stress in daily life",
  fitness: "All things fitness: workout routines, nutrition, progress",
  loseit: "Weight loss support and strategies that work",
  running: "Running community for beginners to marathoners",
  bodyweightfitness: "No-equipment workout routines and progressions",
  gainit: "Hardgainer community for building muscle and weight",
  nutrition: "Science-based nutrition advice and meal planning",
  HealthyFood: "Healthy eating ideas, recipes, and meal prep",
  EatCheapAndHealthy: "Budget-friendly healthy meal ideas",
  sleep: "Better sleep habits and insomnia management",
  insomnia: "Support for chronic insomnia and sleep issues",
  GetOutOfBed: "Morning routine and wake-up strategies",
  BedBros: "Sleep optimization community",
  personalfinance: "Personal finance advice, budgeting, and saving",
  budgetfood: "Eating well on a tight budget",
  frugal: "Living well while spending less",
  povertyfinance: "Financial advice for low-income situations",
  FinancialPlanning: "Long-term financial planning and investment",
  investing: "Investment strategies and market discussion",
  learnprogramming: "Resources and advice for learning to code",
  GetStudying: "Study techniques and academic success",
  IWantToLearn: "Community for learning new skills",
  languagelearning: "Language learning tips, resources, and motivation",
  college: "College life, academics, and campus tips",
  ADHD: "ADHD support and coping strategies",
  selfimprovement: "Personal development and growth community",
  depression: "Support and resources for depression",
  Meditation: "Meditation techniques and mindfulness practice",
  Mindfulness: "Mindfulness-based stress reduction and practice",
  Buddhism: "Buddhist philosophy and meditation practices",
  relationship_advice: "Advice for romantic relationship challenges",
  relationships: "General relationship discussions and support",
  dating_advice: "Dating tips and modern relationship navigation",
  socialskills: "Improving social skills and overcoming awkwardness",
  confidence: "Building self-confidence and self-esteem",
  careerguidance: "Career advice, transitions, and professional growth",
  jobs: "Job hunting, interviews, and workplace advice",
  cscareerquestions: "Tech career advice, interviews, and salary discussion",
  resumes: "Resume reviews and job application tips",
  webdev: "Web development community",
  programming: "General programming discussion",
  writing: "Writing tips, critique, and motivation",
  KeepWriting: "Accountability community for writers",
  writingprompts: "Creative writing prompts and inspiration",
  Journaling: "Journaling practices and techniques",
  books: "Book recommendations and discussion",
  suggestmeabook: "Personalized book recommendations",
  literature: "Literary discussion and analysis",
  bookclub: "Book club discussions and recommendations",
  addiction: "Addiction recovery support community",
  StopSmoking: "Quit smoking support and strategies",
  stopdrinking: "Alcohol sobriety support community",
  NoFap: "Community for overcoming porn addiction",
  cooking: "Cooking tips, recipes, and techniques",
  recipes: "Recipe sharing and cooking ideas",
  declutter: "Decluttering home and life",
  organization: "Home and life organization tips",
  simpleliving: "Intentional, simple living philosophy",
  minimalism: "Minimalist lifestyle discussion",
  anticonsumption: "Anti-consumerism and mindful consumption",
  loneliness: "Support for loneliness and building connections",
  MakeNewFriendsHere: "Making new friends online",
  BreakUps: "Breakup support and recovery",
  ExNoContact: "No contact rule support after breakups",
  parenting: "Parenting advice, tips, and support",
  daddit: "Dad community for parenting and life",
  Mommit: "Mom community for parenting support",
  dogs: "Dog training, care, and community",
  cats: "Cat care, behavior, and community",
  Pets: "General pet care and advice",
  puppy101: "Puppy training and first-time dog owner advice",
  travel: "Travel tips, destinations, and advice",
  solotravel: "Solo travel tips and experiences",
  backpacking: "Backpacking travel and gear discussion",
  onebag: "Minimalist one-bag travel community",
  ArtistLounge: "Artist community for discussion and critique",
  learntodraw: "Learning to draw from any skill level",
  WeAreTheMusicMakers: "Music production and creation community",
}

export function findSubreddits(problem: string): string[] {
  const normalized = problem.toLowerCase().replace(/[^a-z0-9\s]/g, "")
  const words = normalized.split(/\s+/)
  const matched = new Set<string>()

  for (const word of words) {
    if (word.length < 3) continue
    for (const [keyword, subreddits] of Object.entries(SUBREDDIT_MAP)) {
      if (word === keyword || (keyword.length > 4 && word.includes(keyword))) {
        for (const sub of subreddits) {
          matched.add(sub)
        }
      }
    }
  }

  const results = Array.from(matched)

  if (results.length === 0) {
    return ["selfimprovement", "DecidingToBeBetter", "GetMotivated", "productivity", "lifehacks"]
  }

  return results.slice(0, 5)
}

export function getSubredditDescription(name: string): string {
  return SUBREDDIT_DESCRIPTIONS[name] || `A community dedicated to ${name}`
}

export function getAllKeywords(): string[] {
  return Object.keys(SUBREDDIT_MAP)
}

export function getSubredditsForKeyword(keyword: string): string[] {
  return SUBREDDIT_MAP[keyword.toLowerCase()] || []
}
