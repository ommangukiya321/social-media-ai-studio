import { LANGUAGES } from '../post-generator/platforms.js';

export { LANGUAGES };

export const REWRITE_TONES = [
  { value: 'professional', label: 'Professional', emoji: '😊' },
  { value: 'friendly', label: 'Friendly', emoji: '🤝' },
  { value: 'funny', label: 'Funny', emoji: '😄' },
  { value: 'creative', label: 'Creative', emoji: '🎨' },
  { value: 'motivational', label: 'Motivational', emoji: '🏆' },
  { value: 'casual', label: 'Casual', emoji: '👍' },
];

export const REWRITE_STYLES = [
  { value: 'engaging', label: 'Engaging' },
  { value: 'concise', label: 'Concise' },
  { value: 'persuasive', label: 'Persuasive' },
  { value: 'storytelling', label: 'Storytelling' },
  { value: 'formal', label: 'Formal' },
  { value: 'simple', label: 'Simple' },
];

export const POST_LENGTHS = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' },
];

export const EMOJI_CONTROLS = [
  { value: 'with', label: 'With Emojis' },
  { value: 'minimal', label: 'Minimal Emojis' },
  { value: 'without', label: 'Without Emojis' },
];

export const VARIATION_COUNTS = [
  { value: 1, label: '1 Variation' },
  { value: 3, label: '3 Variations' },
  { value: 5, label: '5 Variations' },
  { value: 10, label: '10 Variations' },
];
