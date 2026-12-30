import {
  InstagramGlyph,
  FacebookGlyph,
  LinkedInGlyph,
  XGlyph,
} from '../icons.jsx';

export const PLATFORMS = [
  {
    id: 'instagram',
    label: 'Instagram',
    Icon: InstagramGlyph,
    profileName: 'Create AI',
    handle: '@createai.official',
    subline: 'Original audio',
    tileBg: 'linear-gradient(45deg,#FEDA75,#FA7E1E 38%,#D62976 68%,#962FBF)',
    avatarClass: 'pg-avatar-instagram',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    Icon: FacebookGlyph,
    profileName: 'Create AI',
    handle: 'facebook.com/createai',
    subline: 'Just now',
    tileBg: 'linear-gradient(150deg,#4D9FFF,#1877F2)',
    avatarClass: 'pg-avatar-facebook',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    Icon: LinkedInGlyph,
    profileName: 'Create AI',
    handle: 'AI-powered social media toolkit',
    subline: 'Just now · Edited',
    tileBg: 'linear-gradient(150deg,#2E9BFF,#0A66C2)',
    avatarClass: 'pg-avatar-linkedin',
  },
  {
    id: 'x',
    label: 'X',
    Icon: XGlyph,
    profileName: 'Create AI',
    handle: '@CreateAI',
    subline: null,
    tileBg: 'linear-gradient(150deg,#2A2A35,#05050A)',
    avatarClass: 'pg-avatar-x',
  },
];

export const POST_LENGTHS = [
  { value: 'short', label: 'Short' },
  { value: 'standard', label: 'Standard' },
  { value: 'long', label: 'Long' },
];

export const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'funny', label: 'Funny' },
  { value: 'creative', label: 'Creative' },
  { value: 'informative', label: 'Informative' },
];

export const CALL_TO_ACTIONS = [
  { value: 'none', label: 'None' },
  { value: 'learn-more', label: 'Learn More' },
  { value: 'sign-up', label: 'Sign Up' },
  { value: 'shop-now', label: 'Shop Now' },
  { value: 'contact-us', label: 'Contact Us' },
];

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
  { value: 'hinglish', label: 'Hinglish' },
];

export function getPlatform(id) {
  return PLATFORMS.find((p) => p.id === id) || PLATFORMS[0];
}
