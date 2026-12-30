import { Sparkle } from '../icons.jsx';
import Banner3D from '../common/Banner3D.jsx';

const CHIPS = [
  '⚡ 10 ideas in one click',
  '🔒 100% private — runs in your browser',
  '🎯 8 smart options',
];

export default function PostIdeasGeneratorHeader() {
  return (
    <div className="grid items-center gap-5 pb-2 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div>
        <span className="pg-tool-badge">
          <Sparkle size={13} color="#FFB800" /> AI-Powered Tool
        </span>
        <h1 className="pg-page-title">
          Post Ideas{' '}
          <span className="grad-word">
            Generator
            <svg className="word-underline" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 10 C30 3 55 12 82 7 C95 5 108 6 117 8" fill="none" stroke="#2684FF" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </span>
        </h1>
        <p className="mt-3 max-w-[580px] text-[17px] font-bold leading-snug text-[#07194F] sm:text-[19px]">
          Discover creative and trending post ideas to grow your social media presence!
        </p>
        <ul className="pg-chips" aria-label="Highlights">
          {CHIPS.map((c) => (
            <li key={c} className="pg-chip">{c}</li>
          ))}
        </ul>
      </div>
      <div className="mt-2 lg:mt-0 w-full max-w-[400px] min-w-0">
        <Banner3D variant="post-ideas-generator" />
      </div>
    </div>
  );
}
