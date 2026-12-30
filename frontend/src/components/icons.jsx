export function Sparkle({ size = 20, color = 'currentColor', className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" fill={color} aria-hidden="true">
      <path d="M50 2c3.5 31 14 41.5 45 45-31 3.5-41.5 14-45 45-3.5-31-14-41.5-45-45 31-3.5 41.5-14 45-45Z" transform="translate(2.5 2.5) scale(0.95)" />
    </svg>
  );
}

export function LogoMark({ size = 40 }) {
  return (
    <span className="logo-mark" style={{ width: size, height: size }} aria-hidden="true">
      <Sparkle size={size * 0.58} color="#fff" />
    </span>
  );
}

export function ArrowRight({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 12h16M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlayIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.8v14.4c0 .9 1 1.5 1.8 1L20 13c.8-.5.8-1.6 0-2L8.8 3.8C8 3.3 7 3.9 7 4.8Z" />
    </svg>
  );
}

export function StarRating() {
  return (
    <span className="star-row" aria-label="Rated 5 out of 5">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="15" height="15" viewBox="0 0 24 24" fill="#FFB800" aria-hidden="true">
          <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8L12 2Z" />
        </svg>
      ))}
    </span>
  );
}

export function PencilIcon3D({ size = 84 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="pencilBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4D8FFF" /><stop offset="0.45" stopColor="#075BFA" /><stop offset="1" stopColor="#053FA8" />
        </linearGradient>
      </defs>
      <ellipse cx="58" cy="108" rx="34" ry="7" fill="#061B68" opacity="0.14" />
      <g transform="translate(60 60) scale(1.22) rotate(38) translate(-60 -60)">
        <rect x="48" y="10" width="24" height="14" rx="6" fill="#FF8FA3" />
        <rect x="48" y="22" width="24" height="9" fill="#C9D9FF" />
        <rect x="48" y="31" width="24" height="52" fill="url(#pencilBody)" />
        <rect x="53" y="31" width="6" height="52" fill="#fff" opacity="0.38" />
        <rect x="66" y="31" width="6" height="52" fill="#04123F" opacity="0.22" />
        <path d="M48 83h24l-12 26Z" fill="#FFE1B0" />
        <path d="M54.5 99.5 65.5 99.5 60 109Z" fill="#07194F" />
      </g>
    </svg>
  );
}

export function CameraIcon3D({ size = 84 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="camBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4D8FFF" /><stop offset="0.55" stopColor="#075BFA" /><stop offset="1" stopColor="#05307A" />
        </linearGradient>
        <radialGradient id="camLens" cx="0.38" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#7FB2FF" /><stop offset="0.5" stopColor="#082D91" /><stop offset="1" stopColor="#04123F" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="104" rx="38" ry="7" fill="#061B68" opacity="0.14" />
      <rect x="38" y="20" width="28" height="16" rx="6" fill="#05307A" />
      <rect x="14" y="34" width="92" height="62" rx="15" fill="url(#camBody)" />
      <path d="M14 49a15 15 0 0 1 15-15h62a15 15 0 0 1 15 15v7H14Z" fill="#fff" opacity="0.20" />
      <rect x="84" y="42" width="14" height="9" rx="3" fill="#DCE8FF" />
      <circle cx="60" cy="66" r="20" fill="#DCE8FF" />
      <circle cx="60" cy="66" r="15.5" fill="url(#camLens)" />
      <circle cx="54" cy="60" r="4.5" fill="#fff" opacity="0.85" />
      <circle cx="25" cy="46" r="3" fill="#fff" opacity="0.9" />
      <rect x="22" y="80" width="16" height="5" rx="2.5" fill="#04123F" opacity="0.28" />
      <rect x="82" y="80" width="16" height="5" rx="2.5" fill="#04123F" opacity="0.28" />
    </svg>
  );
}

export function HashtagIcon3D({ size = 84 }) {
  const lines = 'M38 16 L33 88 M64 16 L59 88 M17 42 L88 38 M15 66 L86 62';
  return (
    <svg width={size} height={size} viewBox="0 0 104 104" aria-hidden="true">
      <defs>
        <linearGradient id="hashGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4D8FFF" /><stop offset="0.55" stopColor="#075BFA" /><stop offset="1" stopColor="#05307A" />
        </linearGradient>
      </defs>
      <ellipse cx="52" cy="95" rx="32" ry="6" fill="#061B68" opacity="0.14" />
      <path d={lines} stroke="#05307A" strokeWidth="13" strokeLinecap="round" fill="none" transform="translate(4 5)" opacity="0.55" />
      <path d={lines} stroke="url(#hashGrad)" strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M38 16 L33 88" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.35" transform="translate(-3 0)" />
    </svg>
  );
}

export function RefreshIcon3D({ size = 84 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="refGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4D8FFF" /><stop offset="1" stopColor="#05307A" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="106" rx="34" ry="7" fill="#061B68" opacity="0.14" />
      <g opacity="0.5" transform="translate(4 5)">
        <path d="M30 44a30 30 0 0 1 50-14" stroke="#05307A" strokeWidth="13" strokeLinecap="round" fill="none" />
        <path d="M90 76a30 30 0 0 1-50 14" stroke="#05307A" strokeWidth="13" strokeLinecap="round" fill="none" />
      </g>
      <path d="M28 44a30 30 0 0 1 46-16" stroke="url(#refGrad)" strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M60 10l30 12-16 14-4-15Z" fill="#053FA8" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M92 76a30 30 0 0 1-46 16" stroke="url(#refGrad)" strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M60 110 30 98l16-14 4 15Z" fill="#053FA8" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 36a30 30 0 0 1 34-13" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.5" />
    </svg>
  );
}

export function BulbIcon3D({ size = 84 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="bulbGrad" cx="0.38" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#9DC2FF" /><stop offset="0.5" stopColor="#2684FF" /><stop offset="1" stopColor="#05307A" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="109" rx="28" ry="6" fill="#061B68" opacity="0.14" />
      <g stroke="#FFB800" strokeWidth="4.5" strokeLinecap="round">
        <path d="M60 4v10" /><path d="M26 16l6 8" /><path d="M94 16l-6 8" /><path d="M12 42h11" /><path d="M97 42h11" />
      </g>
      <path d="M60 14a31 31 0 0 1 19 56c-3.4 3-5 6.4-5 10.5H46c0-4.1-1.6-7.5-5-10.5A31 31 0 0 1 60 14Z" fill="url(#bulbGrad)" />
      <ellipse cx="49" cy="38" rx="8" ry="13" fill="#fff" opacity="0.55" transform="rotate(-18 49 38)" />
      <path d="M46 82h28v6H46Z" fill="#082D91" />
      <path d="M48.5 90h23v6h-23Z" fill="#061B68" />
      <path d="M52 98h16l-2.5 9h-11Z" fill="#33508f" />
    </svg>
  );
}

export function StepCardIcon({ size = 110 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="step1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6EA8FF" /><stop offset="1" stopColor="#053FA8" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="100" rx="36" ry="7" fill="#061B68" opacity="0.14" />
      <rect x="18" y="34" width="84" height="56" rx="12" fill="#fff" stroke="#B9D2FF" strokeWidth="3" />
      <rect x="18" y="34" width="84" height="17" rx="8.5" fill="url(#step1)" />
      <circle cx="29" cy="42.5" r="3.2" fill="#fff" /><circle cx="40" cy="42.5" r="3.2" fill="#fff" opacity="0.75" />
      <rect x="28" y="60" width="34" height="7" rx="3.5" fill="#DCE8FF" />
      <rect x="28" y="72" width="24" height="7" rx="3.5" fill="#DCE8FF" />
      <rect x="68" y="60" width="24" height="19" rx="6" fill="#2684FF" />
      <path d="M76 69.5h8M80 65.5v8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M88 84l14 16-6.5.5-3.8 5.5L88 84Z" fill="#061B68" />
      <path d="M88 84l14 16-6.5.5-3.8 5.5L88 84Z" fill="#2684FF" transform="translate(-1.6 -1.6)" />
    </svg>
  );
}

export function StepInputIcon({ size = 110 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="step2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4D8FFF" /><stop offset="1" stopColor="#053FA8" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="96" rx="38" ry="7" fill="#061B68" opacity="0.14" />
      <rect x="14" y="42" width="92" height="34" rx="17" fill="#fff" stroke="#B9D2FF" strokeWidth="3" />
      <rect x="24" y="53" width="40" height="12" rx="6" fill="#DCE8FF" />
      <circle cx="94" cy="59" r="10" fill="url(#step2)" />
      <path d="M90.5 54.5l7 7M97.5 54.5l-7 7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M66 78l30 6-11 3.5-4 11L66 78Z" fill="#061B68" />
      <path d="M66 78l30 6-11 3.5-4 11L66 78Z" fill="#2684FF" transform="translate(-1.8 -1.8)" />
    </svg>
  );
}

export function StepWandIcon({ size = 110 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="wand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2684FF" /><stop offset="1" stopColor="#061B68" />
        </linearGradient>
      </defs>
      <ellipse cx="58" cy="102" rx="32" ry="6" fill="#061B68" opacity="0.14" />
      <path d="M30 94 76 38l10 8L40 102Z" fill="url(#wand)" />
      <path d="M76 38l10 8-4.5 5.5L71.5 43.5Z" fill="#FFB800" />
      <path d="M34 90 76 42" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity="0.45" />
      <path d="M92 18c1.2 7 3 8.8 10 10-7 1.2-8.8 3-10 10-1.2-7-3-8.8-10-10 7-1.2 8.8-3 10-10Z" fill="#FFB800" />
      <path d="M66 12c.9 5.2 2.2 6.5 7.5 7.5-5.3 1-6.6 2.3-7.5 7.5-.9-5.2-2.2-6.5-7.5-7.5 5.3-1 6.6-2.3 7.5-7.5Z" fill="#FFC93C" />
      <circle cx="100" cy="58" r="4" fill="#4D8FFF" />
      <circle cx="52" cy="24" r="3" fill="#2684FF" />
    </svg>
  );
}

export function RocketIcon({ size = 150 }) {
  return (
    <svg className="rocket-svg" width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="rocketBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#DCE8FF" /><stop offset="1" stopColor="#8FB6FF" />
        </linearGradient>
        <linearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFC93C" /><stop offset="0.55" stopColor="#FF7A18" /><stop offset="1" stopColor="#FF4D00" />
        </linearGradient>
      </defs>
      <path className="rocket-flame" d="M60 96c-8-9-12-16-10-26 1 4 4 6 5 4 1-6-1-11 5-18 6 7 4 12 5 18 1 2 4 0 5-4 2 10-2 17-10 26Z" fill="url(#flame)" />
      <path d="M38 66C26 74 20 88 20 100l20-8Z" fill="#075BFA" />
      <path d="M82 66c12 8 18 22 18 34l-20-8Z" fill="#053FA8" />
      <path d="M60 6c15 14 22 34 17 60H43c-5-26 2-46 17-60Z" fill="url(#rocketBody)" />
      <path className="rocket-window-pulse" d="M60 30a12 12 0 1 1 0 24 12 12 0 0 1 0-24Z" fill="#2684FF" stroke="#fff" strokeWidth="3.5" />
      <circle cx="55" cy="37" r="3.4" fill="#fff" opacity="0.9" />
      <path d="M44 64h32l-1.5 9h-29Z" fill="#075BFA" />
      <path d="M48 79h24l-1.5 8h-21Z" fill="#061B68" />
      <circle cx="60" cy="96" r="4" fill="#FFB800" />
    </svg>
  );
}

export function InstagramGlyph({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="17.4" cy="6.6" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function FacebookGlyph({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8V11H9v3h2.5v7h3Z" />
    </svg>
  );
}

export function YoutubeGlyph({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12Z" />
    </svg>
  );
}

export function XGlyph({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L2.4 3h6.4l4.4 5.9L17.8 3Zm-1.1 16.1h1.7L7.7 4.8H5.9l10.8 14.3Z" />
    </svg>
  );
}

export function LinkedInGlyph({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.5c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21h-4V9Z" />
    </svg>
  );
}

export function TelegramGlyph({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.9 4.4 18.8 19c-.2 1-.8 1.2-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L7.2 12.3 2.3 10.8c-1-.3-1.1-1 .2-1.5l19.3-7.4c.9-.3 1.7.2 1.4 1.5Z" transform="scale(0.92) translate(1 1)" />
    </svg>
  );
}

export function UsersIcon({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="17" cy="16" r="7" fill="#4D8FFF" />
      <path d="M4 38c1.5-7 6.5-10.5 13-10.5S28.5 31 30 38Z" fill="#2684FF" />
      <circle cx="34" cy="18" r="5.5" fill="#8FB6FF" />
      <path d="M31 28.2c5.9-.7 10.4 2.5 11.8 8.8H33c-.5-3.6-1-6.4-2-8.8Z" fill="#4D8FFF" />
    </svg>
  );
}

export function RocketMiniIcon({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 22c4 3.5 5.5 7.5 4.5 12l-9 0c-1-4.5.5-8.5 4.5-12Z" fill="#FF8A3D" />
      <path d="M24 3c6 5 9 12 8 19.5H16c-1-7.5 2-14.5 8-19.5Z" fill="#DCE8FF" />
      <path d="M16 20c-4 2.5-6.5 6.5-7 11l7-2.5Z" fill="#2684FF" />
      <path d="M32 20c4 2.5 6.5 6.5 7 11l-7-2.5Z" fill="#075BFA" />
      <circle cx="24" cy="13" r="3.6" fill="#075BFA" stroke="#fff" strokeWidth="1.6" />
    </svg>
  );
}

export function StarBadgeIcon({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="#8FB6FF" aria-hidden="true">
      <path d="M24 3l5.8 12.4 13.6 1.7-10 9.4 2.6 13.4L24 33.5l-12 6.4 2.6-13.4-10-9.4 13.6-1.7L24 3Z" />
    </svg>
  );
}

export function ImageIcon3D({ size = 84 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="postImgSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE9B8" /><stop offset="0.55" stopColor="#FFC98A" /><stop offset="1" stopColor="#FF9E7A" />
        </linearGradient>
        <linearGradient id="postImgFrame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DCE8FF" />
        </linearGradient>
        <clipPath id="postImgClip">
          <rect x="22" y="28" width="76" height="62" rx="9" />
        </clipPath>
      </defs>
      <ellipse cx="60" cy="102" rx="38" ry="7" fill="#061B68" opacity="0.14" />
      <rect x="16" y="22" width="88" height="74" rx="13" fill="url(#postImgFrame)" stroke="#B9D2FF" strokeWidth="3" />
      <g clipPath="url(#postImgClip)">
        <rect x="22" y="28" width="76" height="62" fill="url(#postImgSky)" />
        <circle cx="80" cy="44" r="9" fill="#FFB800" opacity="0.95" />
        <circle cx="80" cy="44" r="13" fill="#FFB800" opacity="0.25" />
        <path d="M22 78 46 52l16 16 12-11 24 21v12H22Z" fill="#2684FF" />
        <path d="M22 84 54 58l20 19 10-8 14 11v10H22Z" fill="#053FA8" />
        <path d="M22 28h76v18c-20-8-52-8-76 0Z" fill="#fff" opacity="0.28" />
      </g>
      <path d="M92 14c1 5.8 2.5 7.3 8.3 8.3-5.8 1-7.3 2.5-8.3 8.3-1-5.8-2.5-7.3-8.3-8.3 5.8-1 7.3-2.5 8.3-8.3Z" fill="#FFB800" />
      <circle cx="24" cy="20" r="3" fill="#2684FF" />
      <circle cx="102" cy="62" r="2.6" fill="#F43F5E" />
      <rect x="22" y="28" width="76" height="62" rx="9" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
}
