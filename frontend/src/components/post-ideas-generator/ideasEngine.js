function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(rng, arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const titleCase = (s) =>
  s
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const AUDIENCE_FOR = {
  students: 'Students',
  creators: 'Creators',
  entrepreneurs: 'Entrepreneurs',
  professionals: 'Professionals',
  homemakers: 'Homemakers',
  'job-seekers': 'Job Seekers',
  'small-business': 'Small Business Owners',
  general: 'Everyone',
};

const AUDIENCE_SHORT = {
  students: 'Students',
  creators: 'Creators',
  entrepreneurs: 'Founders',
  professionals: 'Professionals',
  homemakers: 'Busy Homemakers',
  'job-seekers': 'Job Seekers',
  'small-business': 'Small Businesses',
  general: 'Beginners',
};

const FORMAT_NOUN = {
  reels: 'Reel',
  carousel: 'Carousel Post',
  shorts: 'Short',
  video: 'Video',
  static: 'Post',
  stories: 'Story Series',
  live: 'Live Session',
};

const STYLE_EMOJI = {
  creative: ['⚡', '✨', '🚀'],
  trending: ['🔥', '📈', '⚡'],
  funny: ['😄', '🤣', '😅'],
  emotional: ['❤️', '✨', '💙'],
  professional: ['💼', '📈', '✨'],
  viral: ['🔥', '🚀', '⚡'],
};

const THEMES = [
  {
    keys: ['technology', 'tech', 'ai', 'artificial intelligence', 'software', 'app', 'digital', 'computer', 'coding', 'programming'],
    titles: (t) => [
      `5 AI Tools That Every ${t} Should Try in 2026`,
      `How to Grow on Social Media Using AI?`,
      `${t} Trends You Cannot Ignore in 2026`,
      `AI vs Human — Who Creates Better Content?`,
      `7 Free Tools That Make ${t} 10x Easier`,
      `The Future of ${t}: What Changes Next Year?`,
    ],
    emoji: '⚡',
  },
  {
    keys: ['fitness', 'gym', 'workout', 'health', 'yoga', 'run', 'weight'],
    titles: (t) => [
      `30-Day ${t} Challenge for Beginners`,
      `5 ${t} Mistakes That Slow Your Progress`,
      `What I Learned From 30 Days of ${t}`,
      `Morning ${t} Routine That Actually Works`,
      `Myth vs Fact: ${t} Edition`,
    ],
    emoji: '💪',
  },
  {
    keys: ['travel', 'trip', 'vacation', 'tour', 'destination', 'holiday'],
    titles: (t) => [
      `Travel More, Worry Less — 10 ${t} Tips`,
      `Hidden Gems for Your Next ${t}`,
      `A ${t} Budget Guide for Beginners`,
      `Pack With Me: ${t} Essentials`,
      `Top 5 ${t} Spots Nobody Talks About`,
    ],
    emoji: '✈️',
  },
  {
    keys: ['food', 'recipe', 'cook', 'baking', 'restaurant', 'cafe', 'coffee'],
    titles: (t) => [
      `5 ${t} Recipes You Can Make in 15 Minutes`,
      `Rating Viral ${t} Trends — Honest Review`,
      `${t} Hacks Chefs Don't Share`,
      `A Day of Eating: ${t} Edition`,
    ],
    emoji: '🍽️',
  },
  {
    keys: ['business', 'marketing', 'startup', 'entrepreneur', 'sales', 'brand'],
    titles: (t) => [
      `How I Grew a ${t} Brand From Zero`,
      `5 ${t} Strategies Working Right Now`,
      `${t} Lessons From a ₹0 to ₹1 Lakh Journey`,
      `Stop Doing This in ${t} (Do This Instead)`,
    ],
    emoji: '📈',
  },
  {
    keys: ['study', 'student', 'exam', 'learning', 'education', 'school', 'college'],
    titles: (t) => [
      `Top 5 Productivity Tips for ${t}`,
      `Study Smarter: A ${t} Routine That Works`,
      `5 Notes Tricks Every Student Swears By`,
      `How to Stay Focused While Studying`,
    ],
    emoji: '📚',
  },
  {
    keys: ['fashion', 'style', 'outfit', 'beauty', 'makeup', 'skincare'],
    titles: (t) => [
      `5 ${t} Looks for Every Occasion`,
      `GRWM: My Go-To ${t} Routine`,
      `${t} Trends to Try This Season`,
      `Budget-Friendly ${t} Haul`,
    ],
    emoji: '✨',
  },
];

const GENERIC_TEMPLATES = [
  (t, a) => `5 ${t} Tips Every ${a} Should Know`,
  (t) => `I Tried ${t} for 7 Days — Here's What Happened`,
  (t) => `Stop Doing These 3 ${t} Mistakes`,
  (t) => `Beginner's Guide to ${t} in 2026`,
  (t) => `5 ${t} Secrets Experts Don't Share`,
  (t) => `A Day in the Life of a ${t} Lover`,
  (t) => `Rating Popular ${t} Trends — Honest Review`,
  (t) => `How to Start With ${t} (Zero Budget)`,
  (t) => `${t} Myth vs Fact — What Is Actually True?`,
  (t, a) => `Dear ${a}: Start Your ${t} Journey Today`,
  (t) => `10 ${t} Ideas People Are Saving Right Now`,
  (t) => `Before You Start ${t}, Watch This`,
  (t, a) => `Proven ${t} Routine for ${a}`,
  (t) => `Behind the Scenes: My ${t} Process`,
  (t) => `${t} in 60 Seconds — Quick Breakdown`,
  (t) => `Questions Everyone Asks About ${t}`,
  (t) => `My Honest ${t} Journey — Week 1`,
  (t) => `5 ${t} Tools I Wish I Knew Earlier`,
];

const CATEGORY_HOOKS = {
  educational: (i) => [`${i} Explained Simply`, `Learn ${i} in One Minute`],
  motivational: (i) => [`Your Sign to Start ${i} Today`, `Small Steps, Big ${i} Wins`],
  entertaining: (i) => [`POV: You Discover ${i}`, `${i} Moments You Can't Unsee`],
  informative: (i) => [`${i} Facts You Didn't Know`, `News & Updates: ${i}`],
  promotional: (i) => [`Why Everyone Loves ${i}`, `Limited Offer on ${i}`],
  inspirational: (i) => [`From Zero to Hero in ${i}`, `This ${i} Story Will Inspire You`],
  trending: (i) => [`The ${i} Trend Taking Over`, `${i} Is Trending — Here's Why`],
};

const STYLE_WRAPPERS = {
  funny: (s) => `${s} (Wait for the End 😂)`,
  emotional: (s) => `${s} — A Story Close to My Heart`,
  professional: (s) => `${s}: A Practical Breakdown`,
  viral: (s) => `${s} 🔥`,
  trending: (s) => `${s} — Everyone Is Talking About It`,
  creative: (s) => s,
};

function detectTheme(text) {
  return THEMES.find((th) => th.keys.some((k) => text.includes(k))) || null;
}

export function generateIdeas({
  topic = '',
  platform = 'instagram',
  category = 'educational',
  audience = 'students',
  format = 'reels',
  style = 'creative',
  language = 'en',
  count = 5,
  seed = 1,
} = {}) {
  const rng = mulberry32(Number(seed) * 9973 + 7919);
  const rawTopic = topic.trim() || 'Social Media Growth';
  const T = titleCase(rawTopic);
  const AShort = AUDIENCE_SHORT[audience] || 'Beginners';
  const text = rawTopic.toLowerCase();
  const theme = detectTheme(text);

  let pool = [];
  if (theme) pool.push(...theme.titles(T));
  pool.push(...GENERIC_TEMPLATES.map((fn) => fn(T, AShort)));
  const hooks = (CATEGORY_HOOKS[category] || CATEGORY_HOOKS.educational)(T);
  pool.push(...hooks);

  const shuffled = shuffle(rng, [...new Set(pool)]);
  const wanted = Math.max(1, Math.min(Number(count) || 5, 20));
  const chosen = shuffled.slice(0, wanted);

  const wrap = STYLE_WRAPPERS[style] || STYLE_WRAPPERS.creative;
  const emojis = STYLE_EMOJI[style] || STYLE_EMOJI.creative;
  const formatNoun = FORMAT_NOUN[format] || 'Post';

  if (language === 'hi' || language === 'hinglish') {
    return chosen.map((title, i) => {
      const prefix = language === 'hi' ? 'जानें' : 'Jaano';
      return {
        title: i % 3 === 0 ? `${prefix}: ${title}` : title,
        emoji: pick(rng, emojis),
      };
    });
  }

  return chosen.map((title) => {
    const wrapped = wrap(title);
    const clean = wrapped.replace(/\s*🔥$/, '').trim();
    void formatNoun;
    void platform;
    return { title: clean, emoji: pick(rng, emojis) };
  });
}

export function describeIdea(idea, { topic = '', audience = 'students', format = 'reels', category = 'educational' } = {}) {
  const T = titleCase(topic.trim() || 'this topic');
  const A = AUDIENCE_FOR[audience] || 'your audience';
  const F = FORMAT_NOUN[format] || 'Post';
  return `A ${F.toLowerCase()} idea about “${idea?.title || T}” made for ${A}. Hook viewers in the first 3 seconds, show one clear takeaway, and end with a question or call to action so people save and share it. Category: ${category}.`;
}
