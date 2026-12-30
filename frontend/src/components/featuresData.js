import { PencilIcon3D, CameraIcon3D, ImageIcon3D, HashtagIcon3D, RefreshIcon3D, BulbIcon3D } from './icons';

function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 3).join('');
}

function trim(text) {
  const t = text.trim();
  return t.length > 130 ? `${t.slice(0, 130)}…` : t;
}

export const FEATURES = [
  {
    id: 'post-generator',
    num: '01',
    title: 'Post Generator',
    desc: 'Generate engaging, platform-ready posts tailored to your tone and audience.',
    Icon: PencilIcon3D,
    icon3d: '/assets/icons-3d/icon-post.jpg',
    promptLabel: 'What is your post about?',
    placeholder: 'e.g. A new coffee shop opening in town',
    samples: [
      (t) => `Big news! ${t} is here — and it's even better than we imagined. Come experience it today and tell us what you think!`,
      (t) => `We poured our heart into this one. ${t} — now it's ready for you. Tag a friend who needs to see this!`,
      (t) => `Something exciting just dropped. ${t}. Are you ready? Drop a comment below and let the conversation begin!`,
    ],
  },
  {
    id: 'caption-generator',
    num: '02',
    title: 'Caption Generator',
    desc: 'Create scroll-stopping captions from an image or quick description.',
    Icon: CameraIcon3D,
    icon3d: '/assets/icons-3d/icon-caption.jpg',
    promptLabel: 'Describe your photo',
    placeholder: 'e.g. Sunset at the beach with friends',
    samples: [
      (t) => `Golden hour, good vibes, great company. ${t} — a moment worth keeping forever.`,
      (t) => `${t}. Some memories don't need a filter. What a day to remember!`,
      (t) => `Chasing moments, not things. ${t} — swipe right for the full story.`,
    ],
  },
  {
    id: 'hashtag-generator',
    num: '03',
    title: 'Hashtag Generator',
    desc: 'Discover unique, deduplicated hashtags tailored to your platform.',
    Icon: HashtagIcon3D,
    icon3d: null,
    promptLabel: 'Topic of your content',
    placeholder: 'e.g. Healthy food and fitness lifestyle',
    samples: [
      (t) => `#${slug(t)} #trending #viral #explorepage #instagood #socialmedia #contentcreator #dailyvibes #growth`,
      (t) => `#${slug(t)} #mustsee #instaDaily #photooftheday #creatorspace #reelsinstagram #discover`,
      (t) => `#${slug(t)} #foryou #fyp #trendingnow #explore #instareels #socialmediatips #viralpost`,
    ],
  },
  {
    id: 'post-rewriter',
    num: '04',
    title: 'Post Rewriter',
    desc: 'Polish tone, clarity, and style while preserving your original meaning.',
    Icon: RefreshIcon3D,
    icon3d: null,
    promptLabel: 'Paste the text to rewrite',
    placeholder: 'Paste your original post here…',
    samples: [
      (t) => `Rewritten with a punchier tone: ${t} — clear, confident and ready to post. Want it friendlier, shorter or more formal? Rewrite again to switch styles!`,
      (t) => `Here's a fresher version of your words: "${trim(t)}" — same message, stronger impact, better flow.`,
      (t) => `Polished and post-ready: ${trim(t)} — engaging from the very first line, with a hook your audience can't scroll past.`,
    ],
  },
  {
    id: 'post-ideas',
    num: '05',
    title: 'Post Ideas Generator',
    desc: 'Unlock distinct, creative content ideas for reels, carousels, and more.',
    Icon: BulbIcon3D,
    icon3d: null,
    promptLabel: 'Your niche or topic',
    placeholder: 'e.g. Home baking business',
    samples: [
      (t) => `Here are 3 ideas for ${t}:\n1. "Behind the scenes" — show your process in 30 seconds.\n2. A quick myth-vs-fact carousel.\n3. Ask your audience to vote between two options in Stories.`,
      (t) => `Fresh angles for ${t}:\n1. Show a common mistake and how you fixed it.\n2. Turn a customer question into a post.\n3. A "day in the life" mini-series — Part 1.`,
      (t) => `Try these hooks for ${t}:\n1. "Stop doing this if you want better results…"\n2. "I tried this for 7 days — here's what happened"\n3. "5 things nobody tells you about ${t}"`,
    ],
  },
  {
    id: 'image-generator',
    num: '06',
    title: 'Image Generator',
    desc: 'Generate stunning custom social media visuals from a single prompt.',
    Icon: ImageIcon3D,
    icon3d: null,
    promptLabel: 'Describe your image',
    placeholder: 'e.g. Minimalist coffee flatlay with morning sunlight',
    samples: [
      (t) => `Prompt enhanced for FLUX: ${t} — crisp studio lighting, natural depth of field, high-resolution social-ready composition.`,
    ],
  },
];

export function findFeatureByTitle(title) {
  return FEATURES.find((f) => f.title === title) || null;
}
