import {
  InstagramGlyph,
  FacebookGlyph,
  LinkedInGlyph,
  XGlyph,
  YoutubeGlyph,
} from '../icons.jsx';

export const HASHTAG_PLATFORMS = [
  {
    id: 'instagram',
    label: 'Instagram',
    Icon: InstagramGlyph,
    tileBg: 'linear-gradient(45deg,#FEDA75,#FA7E1E 38%,#D62976 68%,#962FBF)',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    Icon: FacebookGlyph,
    tileBg: 'linear-gradient(150deg,#4D9FFF,#1877F2)',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    Icon: LinkedInGlyph,
    tileBg: 'linear-gradient(150deg,#2E9BFF,#0A66C2)',
  },
  {
    id: 'x',
    label: 'X',
    Icon: XGlyph,
    tileBg: 'linear-gradient(150deg,#2A2A35,#05050A)',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    Icon: YoutubeGlyph,
    tileBg: 'linear-gradient(150deg,#FF4D4D,#C40000)',
  },
];

export const CATEGORIES = [
  { value: 'technology', label: 'Technology' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'business', label: 'Business' },
  { value: 'fitness', label: 'Fitness' },
  { value: 'food', label: 'Food' },
  { value: 'travel', label: 'Travel' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'education', label: 'Education' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'sports', label: 'Sports' },
  { value: 'finance', label: 'Finance' },
  { value: 'health', label: 'Health' },
];

export const HASHTAG_TYPES = [
  { value: 'popular', label: 'Popular' },
  { value: 'trending', label: 'Trending' },
  { value: 'niche', label: 'Niche' },
  { value: 'branded', label: 'Branded' },
  { value: 'evergreen', label: 'Evergreen' },
];

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
  { value: 'hinglish', label: 'Hinglish' },
];

export const HASHTAG_COUNTS = [5, 10, 15, 20, 25, 30];

export const DIFFICULTIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];
