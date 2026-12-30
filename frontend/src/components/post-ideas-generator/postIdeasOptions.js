import { LANGUAGES } from '../post-generator/platforms.js';

export { LANGUAGES };

export const CONTENT_CATEGORIES = [
  { value: 'educational', label: 'Educational' },
  { value: 'motivational', label: 'Motivational' },
  { value: 'entertaining', label: 'Entertaining' },
  { value: 'informative', label: 'Informative' },
  { value: 'promotional', label: 'Promotional' },
  { value: 'inspirational', label: 'Inspirational' },
  { value: 'trending', label: 'Trending' },
];

export const TARGET_AUDIENCES = [
  { value: 'students', label: 'Students' },
  { value: 'creators', label: 'Creators' },
  { value: 'entrepreneurs', label: 'Entrepreneurs' },
  { value: 'professionals', label: 'Professionals' },
  { value: 'homemakers', label: 'Homemakers' },
  { value: 'job-seekers', label: 'Job Seekers' },
  { value: 'small-business', label: 'Small Business Owners' },
  { value: 'general', label: 'General Audience' },
];

export const CONTENT_FORMATS = [
  { value: 'reels', label: 'Reels' },
  { value: 'carousel', label: 'Carousel' },
  { value: 'shorts', label: 'Shorts' },
  { value: 'video', label: 'Video' },
  { value: 'static', label: 'Static Post' },
  { value: 'stories', label: 'Stories' },
  { value: 'live', label: 'Live' },
];

export const IDEA_STYLES = [
  { value: 'creative', label: 'Creative' },
  { value: 'trending', label: 'Trending' },
  { value: 'funny', label: 'Funny' },
  { value: 'emotional', label: 'Emotional' },
  { value: 'professional', label: 'Professional' },
  { value: 'viral', label: 'Viral' },
];

export const IDEA_COUNTS = [5, 10, 15, 20];

export function labelOf(options, value, fallback = '') {
  return options.find((o) => o.value === value)?.label || fallback || value;
}
