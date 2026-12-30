const STOPWORDS = new Set([
  'a', 'an', 'the', 'for', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'with',
  'your', 'my', 'our', 'is', 'are', 'be', 'this', 'that', 'it', 'as', 'by',
  'how', 'what', 'why', 'tips', 'please', 'make', 'create',
]);

const CATEGORY_POOLS = {
  technology: [
    'TechTrends', 'ArtificialIntelligence', 'TechDaily', 'InnovationHub',
    'FutureTech', 'GadgetLovers', 'TechNews', 'CodingLife', 'StartupTech',
    'DigitalTransformation', 'SmartTech', 'TechCommunity',
  ],
  marketing: [
    'MarketingTips', 'BrandGrowth', 'MarketingStrategy', 'SocialMediaMarketing',
    'GrowthMarketing', 'MarketingDaily', 'BrandBuilding', 'ContentMarketing',
    'MarketingMinds', 'DigitalBranding', 'AdIdeas', 'CustomerFirst',
  ],
  business: [
    'BusinessGrowth', 'StartupLife', 'SmallBusiness', 'EntrepreneurLife',
    'BusinessTips', 'GrowYourBusiness', 'BusinessMindset', 'FounderLife',
    'BusinessSuccess', 'WorkSmart', 'BizCommunity', 'LeadershipTips',
  ],
  fitness: [
    'FitnessJourney', 'FitLife', 'WorkoutMotivation', 'HealthyLifestyle',
    'GymLife', 'FitnessTips', 'StayFit', 'MuscleGain', 'FitCommunity',
    'NoPainNoGain', 'TrainHard', 'FitnessGoals',
  ],
  food: [
    'FoodieLife', 'FoodLovers', 'YummyEats', 'HomeCooking', 'FoodPhotography',
    'TastyTreats', 'FoodieCommunity', 'HealthyRecipes', 'InstaFood',
    'FoodBlogger', 'DailyBites', 'FoodGram',
  ],
  travel: [
    'TravelDiaries', 'Wanderlust', 'TravelGram', 'ExploreTheWorld', 'TravelLife',
    'BucketList', 'TravelCommunity', 'HiddenGems', 'TripGoals',
    'AdventureAwaits', 'TravelBug', 'RoamMore',
  ],
  fashion: [
    'FashionDaily', 'StyleInspo', 'OOTD', 'FashionBlogger', 'TrendingStyle',
    'WardrobeEssentials', 'Fashionista', 'StyleGoals', 'OutfitIdeas',
    'GlamUp', 'DailyLook', 'ChicStyle',
  ],
  education: [
    'LearnEveryDay', 'StudyTips', 'EduDaily', 'KnowledgeIsPower', 'StudentLife',
    'LearnAndGrow', 'EducationMatters', 'ExamTips', 'SkillUp', 'ClassroomGoals',
    'StudyGram', 'MindBuilders',
  ],
  entertainment: [
    'EntertainmentDaily', 'MovieTime', 'MusicLovers', 'ShowTime', 'FunVibes',
    'EntertainmentHub', 'BingeWatch', 'PopCulture', 'GoodVibesOnly',
    'WeekendVibes', 'DailyFun', 'VibeCheck',
  ],
  sports: [
    'SportsDaily', 'GameOn', 'SportsLover', 'ChampionMindset', 'SportsCommunity',
    'MatchDay', 'ProAthlete', 'SportsLife', 'TeamSpirit', 'PlayHard',
    'SportsGram', 'WinningMindset',
  ],
  finance: [
    'FinanceTips', 'MoneyMatters', 'InvestSmart', 'WealthBuilding',
    'FinanceDaily', 'SmartMoney', 'StockMarket', 'SavingsTips', 'MoneyGoals',
    'FinancialFreedom', 'BudgetSmart', 'MoneyGram',
  ],
  health: [
    'HealthyLife', 'WellnessJourney', 'SelfCareDaily', 'MindBodySoul',
    'HealthTips', 'BalancedLife', 'WellnessTips', 'StayHealthy',
    'DailyWellness', 'MindfulLiving', 'HealthFirst', 'WellnessGram',
  ],
};

const PLATFORM_POOLS = {
  instagram: [
    'InstaDaily', 'InstaGood', 'ExplorePage', 'PhotoOfTheDay', 'InstaReels',
    'CreatorCommunity', 'InstaTips', 'DailyVibes', 'ReelsInstagram', 'InstaMood',
  ],
  facebook: [
    'FacebookCommunity', 'FBFamily', 'SocialConnect', 'DailyUpdates',
    'CommunityFirst', 'FBReels', 'ShareTheLove', 'GoodVibes',
  ],
  linkedin: [
    'LinkedInLearning', 'ProfessionalGrowth', 'CareerGrowth', 'LeadershipLessons',
    'WorkCulture', 'NetworkingTips', 'ThoughtLeadership', 'LinkedInCommunity',
  ],
  x: [
    'TrendingNow', 'ViralPost', 'XCommunity', 'DailyBuzz', 'TrendingOnX',
    'ViralOnX', 'SocialBuzz', 'TalkOfTheTown',
  ],
  youtube: [
    'YouTubeShorts', 'SubscribeNow', 'TrendingVideo', 'VideoCreator',
    'WatchNow', 'CreatorLife', 'ShortsDaily', 'YTCommunity',
  ],
};

const GENERIC_POOL = [
  'SocialMedia', 'ContentCreation', 'OnlineGrowth', 'SocialGrowth',
  'GrowYourBrand', 'DigitalCreator', 'CreatorEconomy', 'SocialMediaTips',
  'GrowOnSocial', 'ContentCreator', 'ReachMorePeople', 'EngagementBoost',
];

const LANGUAGE_POOLS = {
  hi: ['DesiCreator', 'IndiaDaily', 'BharatVibes', 'DesiSwag', 'IndianCreator'],
  hinglish: ['DesiCreator', 'IndiaDaily', 'BharatVibes', 'DesiSwag', 'IndianCreator'],
};

function wordsOf(text) {
  return (text || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

function pascal(words) {
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed;
  return function next() {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, seedStr) {
  const rand = mulberry32(hashSeed(seedStr));
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function typeCombos(topicTag, topicWords, type) {
  const [first = '', second = ''] = topicWords.map(
    (w) => w.charAt(0).toUpperCase() + w.slice(1),
  );
  switch (type) {
    case 'trending':
      return [`Trending${topicTag}`, `${topicTag}Trending`, `${topicTag}Viral`, 'TrendingNow', 'ViralTopic'];
    case 'niche':
      return [
        `${topicTag}Tips`, `${topicTag}Guide`, `${topicTag}Hacks`,
        `Best${topicTag}Tips`, `${topicTag}ForBeginners`, `${first}Tips`, `${second}Hacks`,
      ].filter(Boolean);
    case 'branded':
      return ['CreateAI', `${topicTag}ByCreateAI`, 'MadeWithCreateAI', `${topicTag}Community`, `${topicTag}Official`];
    case 'evergreen':
      return [
        `${topicTag}Tips`, `${topicTag}Guide`, `${topicTag}Basics`,
        `Learn${topicTag}`, `${topicTag}Essentials`, `${first}Guide`,
      ].filter(Boolean);
    case 'popular':
    default:
      return [
        `${topicTag}Trending`, `${topicTag}Viral`, `Best${topicTag}`,
        `${topicTag}Daily`, 'TrendingNow', 'MustSee',
      ];
  }
}

function fillerCombos(topicTag, topicWords, categoryWords) {
  const bases = [topicTag, ...topicWords.map((w) => pascal([w])), ...categoryWords];
  const suffixes = ['Daily', 'Tips', 'Hub', 'Zone', 'Life', 'World', 'Gram', 'Goals', 'Vibes', 'Community'];
  const out = [];
  bases.forEach((base) => suffixes.forEach((s) => out.push(`${base}${s}`)));
  return out;
}

export function generateHashtags({
  topic = '',
  postContent = '',
  platform = 'instagram',
  category = 'technology',
  type = 'popular',
  language = 'en',
  count = 10,
  difficulty = 'medium',
  attempt = 0,
} = {}) {
  const topicWords = wordsOf(topic);
  const topicTag = pascal(topicWords) || 'Hashtags';

  const contentWords = [...new Set(wordsOf(postContent).filter((w) => !topicWords.includes(w)))];
  const contentCombos = contentWords.slice(0, 5).flatMap((w) => [
    pascal([w, topicWords[topicWords.length - 1] || '']),
    pascal([w]),
  ]);

  const categoryPool = CATEGORY_POOLS[category] || GENERIC_POOL;
  const categoryWords = categoryPool.slice(0, 3);

  const pool = [
    topicTag,
    ...typeCombos(topicTag, topicWords, type),
    ...contentCombos,
    ...categoryPool,
    ...(PLATFORM_POOLS[platform] || []),
    ...(LANGUAGE_POOLS[language] || []),
    ...GENERIC_POOL,
    ...fillerCombos(topicTag, topicWords, categoryWords),
  ];

  const seen = new Set();
  const unique = pool.filter((tag) => {
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  let ranked = unique;

  if (difficulty === 'easy' || difficulty === 'hard') {
    const [head, ...rest] = unique;
    const isLong = (t) => t.length >= 18 || (t.match(/[A-Z]/g) || []).length >= 3;
    const preferred =
      difficulty === 'easy' ? rest.filter((t) => t.length <= 16) : rest.filter(isLong);
    const remainder =
      difficulty === 'easy' ? rest.filter((t) => t.length > 16) : rest.filter((t) => !isLong(t));
    ranked = [head, ...preferred, ...remainder];
  }

  if (attempt > 0) {
    const seed = [topic, postContent, platform, category, type, language, difficulty, attempt].join('|');
    ranked = [ranked[0], ...shuffled(ranked.slice(1), seed)];
  }

  return ranked.slice(0, Math.max(1, count));
}
