import { useCallback } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PenSquare,
  Image as ImageIcon,
  ImagePlus,
  Hash,
  RefreshCw,
  Lightbulb,
} from 'lucide-react';
import { LogoMark, Sparkle } from '../icons.jsx';

const TOOLS = [
  { label: 'Post Generator', icon: PenSquare, to: '/post-generator', isRoute: true },
  { label: 'Caption Generator', icon: ImageIcon, to: '/caption-generator', isRoute: true },
  { label: 'Image Generator', icon: ImagePlus, to: '/image-generator', badge: 'NEW', isRoute: true },
  { label: 'Hashtag Generator', icon: Hash, to: '/hashtag-generator', isRoute: true },
  { label: 'Post Rewriter', icon: RefreshCw, to: '/post-rewriter', isRoute: true },
  { label: 'Post Ideas Generator', icon: Lightbulb, to: '/post-ideas-generator', isRoute: true },
];

function RobotIllustration() {
  return (
    <svg width="168" height="150" viewBox="0 0 168 150" aria-hidden="true" className="pg-robot">
      <ellipse cx="84" cy="140" rx="52" ry="8" fill="#04123F" opacity="0.35" />
      {}
      <path d="M116 96c12-4 22-12 28-24" stroke="#DCE8FF" strokeWidth="11" strokeLinecap="round" fill="none" />
      <circle cx="147" cy="68" r="8" fill="#fff" stroke="#B9D2FF" strokeWidth="2.5" />
      <path d="M147 60v-6M153 63l5-3" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      {}
      <path d="M84 26V12" stroke="#8FB6FF" strokeWidth="5" strokeLinecap="round" />
      <circle cx="84" cy="9" r="6" fill="#4D8FFF" />
      <circle cx="84" cy="9" r="2.6" fill="#fff" />
      {}
      <rect x="34" y="52" width="12" height="26" rx="6" fill="#2684FF" />
      <rect x="122" y="52" width="12" height="26" rx="6" fill="#2684FF" />
      {}
      <rect x="44" y="24" width="80" height="64" rx="24" fill="#FFFFFF" />
      <rect x="44" y="24" width="80" height="64" rx="24" fill="url(#robotSheen)" />
      <defs>
        <linearGradient id="robotSheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#B9D2FF" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="robotFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0A2A7A" />
          <stop offset="1" stopColor="#04123F" />
        </linearGradient>
      </defs>
      <rect x="53" y="34" width="62" height="44" rx="16" fill="url(#robotFace)" />
      <circle cx="72" cy="54" r="5.5" fill="#7FB2FF" />
      <circle cx="96" cy="54" r="5.5" fill="#7FB2FF" />
      <circle cx="70.5" cy="52" r="1.8" fill="#fff" />
      <circle cx="94.5" cy="52" r="1.8" fill="#fff" />
      <path d="M76 67c5 4 11 4 16 0" stroke="#7FB2FF" strokeWidth="3" strokeLinecap="round" fill="none" />
      {}
      <rect x="76" y="88" width="16" height="8" fill="#8FB6FF" />
      <path d="M56 96h56l6 34c.8 5-3 9-8 9H58c-5 0-8.8-4-8-9Z" fill="#EAF1FF" />
      <path d="M56 96h56l2.5 16H53.5Z" fill="#B9D2FF" opacity="0.7" />
      <circle cx="84" cy="118" r="7" fill="#2684FF" />
      <circle cx="84" cy="118" r="3" fill="#DCE8FF" />
      {}
      <path d="M53 100c-9 5-13 13-12 24" stroke="#DCE8FF" strokeWidth="10" strokeLinecap="round" fill="none" />
      <circle cx="41" cy="127" r="7" fill="#fff" stroke="#B9D2FF" strokeWidth="2.5" />
    </svg>
  );
}

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const bubbleText =
    pathname === '/image-generator'
      ? ['Turn Ideas', 'Into Stunning', 'Visuals']
      : pathname === '/hashtag-generator'
        ? ['Get Viral', 'with Trending', 'Hashtags']
        : pathname === '/post-ideas-generator'
          ? ['Get Creative', 'Post Ideas!']
          : ["Let's Create", 'Something Amazing!'];

  const goHome = useCallback(() => {
    onClose?.();
    navigate('/');
  }, [navigate, onClose]);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-[#04123F]/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`pg-sidebar fixed inset-y-0 left-0 z-50 flex w-[282px] shrink-0 flex-col overflow-y-auto transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Dashboard sidebar"
      >
        <div className="flex items-center gap-2.5 px-6 pb-2 pt-6">
          <Link to="/" className="flex items-center gap-2.5" onClick={onClose} aria-label="Create AI home">
            <LogoMark size={40} />
            <span className="text-[21px] font-extrabold tracking-tight text-white">
              Create <span className="text-[#4D8FFF]">AI</span>
            </span>
          </Link>
        </div>

        <nav className="mt-5 flex-1 px-4" aria-label="Tools">
          <button
            type="button"
            onClick={goHome}
            className="pg-side-link"
          >
            <span className="pg-side-icon"><LayoutDashboard size={19} /></span>
            Dashboard
          </button>

          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            const cls = 'pg-side-link';
            const content = (
              <>
                <span className="pg-side-icon"><Icon size={19} /></span>
                <span className="flex-1 whitespace-nowrap text-left">{tool.label}</span>
                {tool.badge && <span className="pg-new-badge">{tool.badge}</span>}
              </>
            );
            return tool.isRoute ? (
              <NavLink key={tool.label} to={tool.to} className={({ isActive }) => `${cls} ${isActive ? 'is-active' : ''}`} onClick={onClose}>
                {content}
              </NavLink>
            ) : (
              <NavLink
                key={tool.label}
                to={tool.to}
                className={cls}
                onClick={onClose}
                title={`${tool.label} — open the features section on the home page`}
              >
                {content}
              </NavLink>
            );
          })}
        </nav>

        <div className="relative mx-4 mb-6 mt-8">
          <Sparkle size={16} color="#4D8FFF" className="pg-robot-sparkle" />
          <div className="flex justify-center">
            <RobotIllustration />
          </div>
          <div className="pg-robot-bubble">
            {bubbleText.map((line, i) => (
              <span key={line}>
                {i > 0 && <br />}
                {line}
              </span>
            ))}{' '}
            <Sparkle size={11} color="#FFC93C" className="inline-block align-middle" />
          </div>
        </div>
      </aside>
    </>
  );
}
