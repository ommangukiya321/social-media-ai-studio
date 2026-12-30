import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronDown,
  Hash,
  Home,
  ImagePlus,
  Lightbulb,
  LogOut,
  LogIn,
  Menu,
  PenSquare,
  RefreshCw,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PAGE_LINKS = [
  { label: 'About', href: '/#about' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Testimonials', href: '/#testimonials' },
  { label: 'Contact', href: '/#contact' },
];

const FEATURE_MENU = [
  { label: 'Post Generator', to: '/post-generator', icon: PenSquare },
  { label: 'Image Generator', to: '/image-generator', icon: ImagePlus },
  { label: 'Caption Generator', to: '/caption-generator', icon: Sparkles },
  { label: 'Hashtag Generator', to: '/hashtag-generator', icon: Hash },
  { label: 'Post Rewriter', to: '/post-rewriter', icon: RefreshCw },
  { label: 'Post Ideas Generator', to: '/post-ideas-generator', icon: Lightbulb },
];

const INITIAL_NOTIFICATIONS = [
  { id: 1, title: 'Welcome to Create AI', text: 'Start creating posts, captions and hashtags in seconds.', time: '2h ago' },
  { id: 2, title: 'New tool is live', text: 'The Post Generator is now available in your dashboard.', time: '5h ago' },
];

function Avatar({ initials = 'G' }) {
  return (
    <span className="pg-avatar" aria-hidden="true">
      <span className="pg-avatar-initials">{initials}</span>
    </span>
  );
}

export default function DashboardNavbar({ onMenuClick }) {
  const { user, isAuthenticated, sessionId, signout } = useAuth();
  const [menuState, setMenuState] = useState({ name: null, pathname: '' });
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const barRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const initials = (user?.name || 'Guest')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'G';

  const openMenu = menuState.pathname === location.pathname ? menuState.name : null;
  const toggle = (name) =>
    setMenuState((prev) =>
      prev.pathname === location.pathname && prev.name === name
        ? { name: null, pathname: location.pathname }
        : { name, pathname: location.pathname }
    );
  const close = () => setMenuState({ name: null, pathname: location.pathname });

  const markAllRead = () => setNotifications([]);

  useEffect(() => {
    if (!openMenu) return undefined;
    const onPointerDown = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) {
        setMenuState({ name: null, pathname: location.pathname });
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuState({ name: null, pathname: location.pathname });
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenu, location.pathname]);

  return (
    <header ref={barRef} className="pg-topnav sticky top-0 z-30">
      <button
        type="button"
        className="pg-icon-btn pg-menu-btn lg:hidden"
        onClick={onMenuClick}
        aria-label="Open sidebar menu"
      >
        <Menu size={21} />
      </button>

      <nav className="pg-topnav-links" aria-label="Primary">
        <NavLink to="/" end className={({ isActive }) => `pg-topnav-link ${isActive ? 'is-active-page' : ''}`}>
          <Home size={17} /> Home
        </NavLink>

        <div className="relative">
          <button
            type="button"
            className={`pg-topnav-link pg-features-pill ${openMenu === 'features' || ['/post-generator', '/caption-generator', '/image-generator', '/hashtag-generator', '/post-rewriter', '/post-ideas-generator'].includes(location.pathname) ? 'is-open' : ''}`}
            onClick={() => toggle('features')}
            aria-expanded={openMenu === 'features'}
            aria-haspopup="menu"
          >
            Features
            <ChevronDown size={15} className={`transition-transform duration-300 ${openMenu === 'features' ? 'rotate-180' : ''}`} />
          </button>
          {openMenu === 'features' && (
            <div className="pg-dropdown" role="menu">
              {FEATURE_MENU.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  className="pg-dropdown-item"
                  onClick={() => {
                    close();
                    navigate(item.to);
                  }}
                >
                  <item.icon size={16} className="text-[#075BFA]" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {location.pathname === item.to && <Check size={15} className="text-[#075BFA]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {PAGE_LINKS.map((link) => (
          <Link key={link.label} to={link.href} className="pg-topnav-link">
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2.5 sm:gap-4">
        <div className="relative">
          <button
            type="button"
            className="pg-icon-btn relative"
            onClick={() => toggle('bell')}
            aria-label={notifications.length ? `${notifications.length} unread notifications` : 'Notifications'}
            aria-expanded={openMenu === 'bell'}
          >
            <Bell size={20} />
            {notifications.length > 0 && (
              <span className="pg-bell-badge" aria-hidden="true">{notifications.length}</span>
            )}
          </button>
          {openMenu === 'bell' && (
            <div className="pg-dropdown pg-dropdown-right pg-notif-panel" role="menu" aria-label="Notifications">
              <div className="flex items-center justify-between px-4 pb-2 pt-3">
                <h3 className="text-[15px] font-bold text-[#07194F]">Notifications</h3>
                {notifications.length > 0 && (
                  <button type="button" className="text-[12.5px] font-semibold text-[#075BFA] hover:underline" onClick={markAllRead}>
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="px-4 pb-4 pt-1 text-[13.5px] text-[#5B6B8C]">You&apos;re all caught up. No new notifications.</p>
              ) : (
                <ul className="pb-2">
                  {notifications.map((n) => (
                    <li key={n.id} className="pg-notif-item">
                      <span className="pg-notif-dot" aria-hidden="true" />
                      <span>
                        <strong className="block text-[13.5px] text-[#07194F]">{n.title}</strong>
                        <span className="block text-[13px] leading-snug text-[#5B6B8C]">{n.text}</span>
                        <span className="mt-0.5 block text-[11.5px] text-[#93A7D9]">{n.time}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-full p-1 transition hover:bg-[#EDF3FF]"
            onClick={() => toggle('profile')}
            aria-expanded={openMenu === 'profile'}
            aria-haspopup="menu"
            aria-label="Account menu"
          >
            <Avatar initials={initials} />
            <ChevronDown size={16} className={`hidden text-[#2A3A66] transition-transform duration-300 sm:block ${openMenu === 'profile' ? 'rotate-180' : ''}`} />
          </button>
          {openMenu === 'profile' && (
            <div className="pg-dropdown pg-dropdown-right" role="menu" aria-label="Account">
              <div className="pg-dropdown-head px-4 pb-3 pt-3.5">
                <p className="text-[14.5px] font-bold text-[#07194F]">
                  {isAuthenticated ? user?.name : 'Guest Session'}
                </p>
                <p className="text-[12.5px] text-[#5B6B8C]">
                  {isAuthenticated ? user?.email : 'Sign in to sync your account'}
                </p>
                {sessionId && (
                  <p className="mt-1 font-mono text-[11px] text-[#93A7D9]">
                    SID: {sessionId.slice(0, 8)}…{sessionId.slice(-4)}
                  </p>
                )}
              </div>
              {isAuthenticated ? (
                <>
                  <button type="button" role="menuitem" className="pg-dropdown-item" onClick={close}>
                    <User size={16} className="text-[#075BFA]" /> My Profile
                  </button>
                  <button type="button" role="menuitem" className="pg-dropdown-item" onClick={close}>
                    <Settings size={16} className="text-[#075BFA]" /> Settings
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="pg-dropdown-item"
                    onClick={async () => {
                      close();
                      await signout();
                      navigate('/');
                    }}
                  >
                    <LogOut size={16} className="text-[#075BFA]" /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    className="pg-dropdown-item"
                    onClick={() => {
                      close();
                      navigate('/signin', { state: { from: location.pathname } });
                    }}
                  >
                    <LogIn size={16} className="text-[#075BFA]" /> Sign In
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="pg-dropdown-item"
                    onClick={() => {
                      close();
                      navigate('/signup', { state: { from: location.pathname } });
                    }}
                  >
                    <User size={16} className="text-[#075BFA]" /> Create Account
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
