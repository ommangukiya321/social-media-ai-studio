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
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const finish = (s) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

function cleanCore(description = '') {
  let core = description.replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');
  if (core.length > 90) {
    const words = core.slice(0, 90).split(' ');
    core = (words.length > 3 ? words.slice(0, -1).join(' ') : words.join(' ')).trim();
  }
  return core;
}

const THEMES = [
  {
    id: 'birthday',
    keys: ['birthday', 'cake', 'party', 'celebrat', 'anniversary'],
    emojis: ['🎂', '🎉', '🥳'],
    lines: [
      'Another year, another reason to celebrate',
      'Good people, great cake, unforgettable day',
      'Making memories and eating cake — perfect combo',
      'Here\'s to another trip around the sun',
    ],
    tags: ['#birthday', '#birthdayvibes', '#celebrate'],
  },
  {
    id: 'food',
    keys: ['food', 'coffee', 'eat', 'dish', 'breakfast', 'brunch', 'burger', 'pizza', 'cake', 'tea', 'meal'],
    emojis: ['😋', '☕', '🍽️'],
    lines: [
      'Good food, good mood — that\'s the recipe',
      'Calories don\'t count when it tastes this good',
      'First we eat, then we do everything else',
      'Serving looks and flavours in equal measure',
    ],
    tags: ['#foodie', '#foodphotography', '#instafood'],
  },
  {
    id: 'pet',
    keys: ['dog', 'cat', 'pet', 'puppy', 'kitten', 'bird'],
    emojis: ['🐾', '❤️', '😍'],
    lines: [
      'Too cute to handle, impossible to ignore',
      'Four paws and endless joy',
      'This little one runs the whole house',
      'Pawsitive vibes only, always',
    ],
    tags: ['#petsofinstagram', '#dogsofinstagram', '#catsofinstagram'],
  },
  {
    id: 'sunset-beach',
    keys: ['sunset', 'beach', 'ocean', 'sea', 'wave', 'sunrise', 'coast', 'island'],
    emojis: ['🌅', '🌊', '☀️'],
    lines: [
      'Golden hour hits different here',
      'Life is better with a beautiful sunset',
      'Salty air, sandy hair, zero worries',
      'Chasing sunsets and good vibes',
      'Nature speaks louder than words',
    ],
    tags: ['#sunset', '#beachday', '#goldenhour', '#oceanview'],
  },
  {
    id: 'mountain-nature',
    keys: ['mountain', 'nature', 'forest', 'tree', 'hike', 'hiking', 'valley', 'garden', 'flower', 'rain', 'sky'],
    emojis: ['🌿', '🏔️', '🌸'],
    lines: [
      'Lost in nature, exactly where I belong',
      'Fresh air and mountain views fix everything',
      'Nature never goes out of style',
      'Take me back to the greenery',
    ],
    tags: ['#naturephotography', '#mountainview', '#wanderlust'],
  },
  {
    id: 'fitness',
    keys: ['gym', 'workout', 'fitness', 'run', 'running', 'yoga', 'sport', 'train'],
    emojis: ['💪', '🏃', '🔥'],
    lines: [
      'Stronger every single day',
      'Sweat now, shine later',
      'Progress, not perfection',
      'Discipline over motivation, every time',
    ],
    tags: ['#fitnessmotivation', '#gymlife', '#workoutoftheday'],
  },
  {
    id: 'work',
    keys: ['office', 'work', 'business', 'team', 'meeting', 'startup', 'project', 'launch'],
    emojis: ['💼', '🚀', '✨'],
    lines: [
      'Building something great, one step at a time',
      'Teamwork makes the dream work',
      'Focused on growth, driven by goals',
      'Small wins, big momentum',
    ],
    tags: ['#businessgrowth', '#teamwork', '#entrepreneur'],
  },
  {
    id: 'travel-friends',
    keys: ['travel', 'trip', 'friend', 'friends', 'family', 'vacation', 'holiday', 'journey', 'adventure'],
    emojis: ['✈️', '🌍', '📸'],
    lines: [
      'Good friends and great adventures',
      'Collect moments, not things',
      'Travel far, stay close to the people you love',
      'Every journey is better with the right crew',
    ],
    tags: ['#travelgram', '#wanderlust', '#travelphotography'],
  },
  {
    id: 'selfie-fashion',
    keys: ['selfie', 'portrait', 'fashion', 'style', 'outfit', 'smile', 'me'],
    emojis: ['✨', '💙', '😊'],
    lines: [
      'Confidence looks good on me',
      'Smile first, everything else follows',
      'Just being unapologetically me',
      'Good vibes and even better energy',
    ],
    tags: ['#ootd', '#portraitphotography', '#instagood'],
  },
  {
    id: 'city',
    keys: ['city', 'street', 'downtown', 'urban', 'building', 'night'],
    emojis: ['🌆', '✨', '📸'],
    lines: [
      'City lights and late nights',
      'Concrete jungle, golden soul',
      'Every corner tells a new story',
      'Alive in the heart of the city',
    ],
    tags: ['#citylife', '#urbanphotography', '#streetphotography'],
  },
];

const GENERIC_THEME = {
  id: 'generic',
  emojis: ['✨', '💙', '📸'],
  lines: [
    'A moment worth keeping forever',
    'Good vibes only, always',
    'Little moments, big feelings',
    'This one deserves a spot on the feed',
    'Pure, simple and beautiful',
  ],
  tags: ['#instagood', '#photooftheday', '#moments'],
};

function detectTheme(text) {
  return THEMES.find((t) => t.keys.some((k) => text.includes(k))) || GENERIC_THEME;
}

const TONE_LINES = {
  funny: [
    'Plot twist: it got even better in person',
    'Nobody move — this moment is too good',
    '10/10, would live this again',
    'Warning: extreme cuteness ahead',
    'Me: one photo. Also me: forty photos later',
  ],
  friendly: [
    'Good vibes and even better company',
    'Grateful for moments like these',
    'So glad we captured this one',
    'Sharing a little happiness today',
    'Hope this makes you smile too',
  ],
  professional: [
    'Proud to share this milestone with our community',
    'Quality and consistency in every detail',
    'Thank you for being part of the journey',
    'Committed to excellence, every single day',
    'Excited to share what\'s next',
  ],
  emotional: [
    'Some moments stay with you forever',
    'My heart is so full right now',
    'Gratitude looks good on days like this',
    'A memory I\'ll treasure always',
    'Feeling blessed beyond words',
  ],
  motivational: [
    'Dream big, start small, stay consistent',
    'One step closer to the goal',
    'Your only limit is you',
    'Keep going — future you is watching',
    'Small efforts today, big results tomorrow',
  ],
};

const STYLE_LINES = {
  poetic: [
    'Where the light lingers a little longer',
    'A quiet kind of beautiful',
    'And for a second, time stood still',
    'Poetry written in moments like these',
    'The world felt softer right here',
  ],
  casual: [
    'just a really good day, honestly',
    'no filter needed for this one',
    'core memory unlocked',
    'simple days hit the hardest',
    'another one for the good times folder',
  ],
  minimal: ['.', 'Pure and simple', 'Good vibes only', 'Stay happy, stay blessed'],
  professional: TONE_LINES.professional,
};

const GENERIC_LINES_HI = [
  'वाह! क्या कमाल का पल है',
  'ये पल हमेशा याद रहेगा',
  'खुशियों से भरा एक सुंदर दिन',
  'प्रकृति की गोद में सुकून',
  'दोस्तों के साथ हर पल खास',
  'ये तस्वीर सब कुछ कहती है',
];
const GENERIC_LINES_HINGLISH = [
  'Kya baat hai, kya moment hai!',
  'Ye pal hamesha yaad rahega',
  'Khushiyon bhara ek khoobsurat din',
  'Doston ke saath har pal special',
  'Bas ekdum perfect vibes!',
  'Nature ke beech sukoon hi sukoon',
];

const CTA_MAP = {
  en: {
    'learn-more': 'Learn more — link in bio!',
    'sign-up': 'Sign up today — link in bio!',
    'shop-now': 'Shop now — link in bio!',
    'contact-us': 'DM us to get started!',
    none: '',
  },
  hi: {
    'learn-more': 'और जानें — लिंक बायो में है!',
    'sign-up': 'आज ही साइन अप करें — लिंक बायो में है!',
    'shop-now': 'अभी खरीदें — लिंक बायो में है!',
    'contact-us': 'शुरू करने के लिए DM करें!',
    none: '',
  },
  hinglish: {
    'learn-more': 'Aur jaano — link bio mein hai!',
    'sign-up': 'Aaj hi sign up karo — link bio mein hai!',
    'shop-now': 'Abhi shop karo — link bio mein hai!',
    'contact-us': 'Start karne ke liye DM karo!',
    none: '',
  },
};

const PLATFORM_TAGS = {
  instagram: ['#instagood', '#photooftheday', '#explorepage'],
  facebook: ['#facebookcommunity', '#sharethemoment'],
  linkedin: ['#linkedincommunity', '#leadership', '#networking'],
  x: ['#viral', '#trending'],
};

const STOPWORDS = new Set([
  'with', 'from', 'this', 'that', 'the', 'and', 'beautiful', 'amazing', 'photo', 'picture', 'image', 'beach',
]);

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    .slice(0, 2)
    .join('');
}

export function generateHashtags({ description = '', keywords = '', platform = 'instagram' } = {}) {
  const text = `${description} ${keywords}`.toLowerCase();
  const theme = detectTheme(text);
  const tags = [...theme.tags];
  const fromDesc = slugify(description);
  if (fromDesc) tags.push(`#${fromDesc}`);
  keywords
    .split(/[,\s]+/)
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 3)
    .forEach((k) => tags.push(`#${slugify(k)}`));
  (PLATFORM_TAGS[platform] || []).forEach((t) => tags.push(t));
  const unique = [...new Set(tags.filter((t) => t.length > 1 && t !== '#'))];
  return unique.slice(0, platform === 'x' ? 6 : 10);
}

function stripEmojis(text) {
  return text
    .replaceAll('\uFE0F', '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function applyEmoji(text, theme, mode, rng) {
  if (mode === 'without') return stripEmojis(text);
  if (mode === 'minimal') return `${stripEmojis(text)} ${pick(rng, theme.emojis)}`;
  const e1 = pick(rng, theme.emojis);
  let e2 = pick(rng, theme.emojis);
  if (e2 === e1) e2 = theme.emojis[(theme.emojis.indexOf(e1) + 1) % theme.emojis.length];
  const firstSentence = text.match(/^[^.!?]+[.!?]\s*/);
  const withMid = firstSentence && firstSentence[0].length < text.length
    ? `${firstSentence[0].trim()} ${e1} ${text.slice(firstSentence[0].length)}`
    : text;
  return `${withMid.trim()} ${e2}`.trim();
}

export function generateCaptions({
  description = '',
  keywords = '',
  audience = '',
  platform = 'instagram',
  tone = 'friendly',
  language = 'en',
  length = 'medium',
  emoji = 'with',
  style = 'creative',
  callToAction = 'none',
  includeHashtags = false,
  seed = 1,
} = {}) {
  const rng = mulberry32(Number(seed) * 9973 + 12345);
  const text = `${description} ${keywords}`.toLowerCase();
  const theme = style === 'minimal' ? GENERIC_THEME : detectTheme(text);
  const core = cleanCore(description);
  const coreLines = core
    ? [
        `${cap(core)} — and honestly, it shows`,
        `Featuring ${core.toLowerCase().startsWith('a ') || core.toLowerCase().startsWith('an ') ? core.toLowerCase() : core.toLowerCase()} and all the good vibes`,
        `Just ${core.toLowerCase()} — pure magic`,
      ]
    : [];

  const isHindi = language === 'hi';
  const toneLines = TONE_LINES[tone] || TONE_LINES.friendly;
  let pool;
  if (isHindi) {
    pool = [...GENERIC_LINES_HI, ...coreLines];
  } else if (language === 'hinglish') {
    pool = [...GENERIC_LINES_HINGLISH, ...coreLines];
  } else if (style === 'poetic' || style === 'casual' || style === 'professional') {
    pool = [...STYLE_LINES[style], ...toneLines.slice(0, 3), ...theme.lines, ...coreLines];
  } else if (style === 'minimal') {
    pool = [...coreLines, ...theme.lines, ...toneLines.slice(0, 2), 'Good vibes only'];
  } else {
    pool = [...toneLines, ...theme.lines, ...coreLines];
  }

  const shuffledPool = shuffle(rng, pool);
  const effectiveLength = platform === 'x' ? 'short' : length;
  const sentenceCount = effectiveLength === 'short' || style === 'minimal' ? 1 : effectiveLength === 'long' ? 3 : 2;
  const cta = (CTA_MAP[language] || CTA_MAP.en)[callToAction] || '';
  const hashtags = includeHashtags ? generateHashtags({ description, keywords, platform }).slice(0, 3).join(' ') : '';

  const captions = [];
  for (let i = 0; i < 5; i += 1) {
    const stride = Math.max(1, Math.floor(shuffledPool.length / 5));
    const start = (i * stride) % shuffledPool.length;
    const sentences = [];
    for (let s = 0; s < sentenceCount; s += 1) {
      sentences.push(shuffledPool[(start + s) % shuffledPool.length]);
    }
    let caption = sentences.map((s) => finish(s)).join(' ');
    if (audience && i === 1 && !isHindi) {
      caption = `${caption} Made with love for ${audience.trim()}.`;
    }
    if (cta && (effectiveLength === 'long' || i === 0)) caption = `${caption} ${cta}`;
    caption = applyEmoji(caption, theme, emoji, rng).replace(/\s+([.!?])/g, '$1');
    if (hashtags && i % 2 === 0) caption = `${caption}\n${hashtags}`;
    captions.push(caption.trim().replace(/ {2,}/g, ' '));
  }
  return [...new Set(captions)].slice(0, 5);
}
