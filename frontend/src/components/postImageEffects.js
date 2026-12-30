import { Contrast, Film, ImagePlus, Snowflake, Sparkles, Star, Sun } from 'lucide-react';

export const EFFECT_ICONS = {
  none: ImagePlus,
  vibrant: Sparkles,
  warm: Sun,
  cool: Snowflake,
  mono: Contrast,
  vintage: Film,
  dream: Star,
};
export const POST_IMAGE_EFFECTS = [
  {
    id: 'none',
    label: 'Original',
    filter: 'none',
    overlay: 'none',
    bubble: 'linear-gradient(145deg,#4D8FFF,#053FA8)',
  },
  {
    id: 'vibrant',
    label: 'Vibrant',
    filter: 'saturate(1.5) contrast(1.12)',
    overlay: 'linear-gradient(135deg,rgba(244,63,94,0.18),rgba(7,91,250,0.18))',
    bubble: 'linear-gradient(145deg,#FB7185,#E11D48)',
  },
  {
    id: 'warm',
    label: 'Warm Sunset',
    filter: 'sepia(0.35) saturate(1.3) hue-rotate(-12deg) brightness(1.05)',
    overlay: 'linear-gradient(160deg,rgba(255,158,44,0.28),rgba(244,63,94,0.10))',
    bubble: 'linear-gradient(145deg,#FFC93C,#FF7A18)',
  },
  {
    id: 'cool',
    label: 'Cool Blue',
    filter: 'saturate(1.1) hue-rotate(16deg) brightness(1.03) contrast(1.06)',
    overlay: 'linear-gradient(160deg,rgba(77,143,255,0.24),rgba(6,27,104,0.14))',
    bubble: 'linear-gradient(145deg,#7FB2FF,#075BFA)',
  },
  {
    id: 'mono',
    label: 'Mono',
    filter: 'grayscale(1) contrast(1.18)',
    overlay: 'linear-gradient(160deg,rgba(255,255,255,0.10),rgba(0,0,0,0.22))',
    bubble: 'linear-gradient(145deg,#9AA7C7,#24365E)',
  },
  {
    id: 'vintage',
    label: 'Vintage Film',
    filter: 'sepia(0.55) contrast(0.95) brightness(0.94) saturate(0.85)',
    overlay: 'radial-gradient(ellipse at center,transparent 55%,rgba(120,72,20,0.35))',
    bubble: 'linear-gradient(145deg,#D9A05B,#8A5A1E)',
  },
  {
    id: 'dream',
    label: 'Dream Glow',
    filter: 'brightness(1.12) saturate(1.25) contrast(1.02)',
    overlay: 'radial-gradient(ellipse at 50% 35%,rgba(255,255,255,0.38),transparent 65%)',
    bubble: 'linear-gradient(145deg,#C4B5FD,#7C3AED)',
  },
];

export function getPostImageEffect(id) {
  return POST_IMAGE_EFFECTS.find((e) => e.id === id) || POST_IMAGE_EFFECTS[0];
}
