import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogoMark, ArrowRight, Sparkle } from './icons';

const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features', caret: true },
  { label: 'About', href: '#about' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Contact', to: '/contact' },
];

const SECTION_IDS = ['home', 'features', 'about', 'how-it-works', 'testimonials'];

export default function Navbar() {
  const { user, isAuthenticated, signout } = useAuth();
  const [active, setActive] = useState('Home');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const link = LINKS.find((l) => l.href === `#${e.target.id}`);
            if (link) setActive(link.label);
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const go = (label) => {
    setActive(label);
    setOpen(false);
  };

  return (
    <header className={`navbar-wrap ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container">
        <nav className="navbar" aria-label="Main navigation">
          <a href="#home" className="brand" onClick={() => go('Home')} aria-label="Create AI home">
            <LogoMark size={42} />
            <span className="brand-name">
              Create <span className="brand-ai">AI</span>
            </span>
          </a>

          <ul className="nav-links">
            {LINKS.map((link) => (
              <li key={link.label}>
                {link.to ? (
                  <Link
                    to={link.to}
                    className={`nav-link ${active === link.label ? 'active' : ''}`}
                    onClick={() => go(link.label)}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    href={link.href}
                    className={`nav-link ${active === link.label ? 'active' : ''}`}
                    onClick={() => go(link.label)}
                  >
                    {link.label}
                    {link.caret && (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M5 9l7 7 7-7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                    {active === link.label && <span className="nav-dot" aria-hidden="true" />}
                  </a>
                )}
              </li>
            ))}
          </ul>

          <div className="nav-cta">
            {isAuthenticated ? (
              <>
                <Link
                  to="/post-generator"
                  className="nav-link"
                  style={{ fontWeight: 700 }}
                  title={user?.email}
                >
                  Hi, {user?.name?.split(' ')[0] || 'Creator'}
                </Link>
                <button
                  type="button"
                  className="btn btn-dark btn-nav"
                  onClick={() => signout()}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/signin" className="nav-link" style={{ fontWeight: 700 }}>
                  Sign In
                </Link>
                <Link to="/signup" className="btn btn-dark btn-nav">
                  <Sparkle size={13} color="#fff" />
                  Get Started
                  <ArrowRight size={15} />
                </Link>
              </>
            )}
            <button
              className="hamburger"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              <span className={open ? 'open' : ''} />
              <span className={open ? 'open' : ''} />
              <span className={open ? 'open' : ''} />
            </button>
          </div>
        </nav>

        <div className={`mobile-menu ${open ? 'open' : ''}`}>
          <ul>
            {LINKS.map((link) => (
              <li key={link.label}>
                {link.to ? (
                  <Link to={link.to} className={active === link.label ? 'active' : ''} onClick={() => go(link.label)}>
                    {link.label}
                  </Link>
                ) : (
                  <a href={link.href} className={active === link.label ? 'active' : ''} onClick={() => go(link.label)}>
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
          {isAuthenticated ? (
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => {
                setOpen(false);
                signout();
              }}
            >
              Sign Out ({user?.name?.split(' ')[0] || 'Account'})
            </button>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              <Link to="/signin" className="btn btn-light" onClick={() => setOpen(false)}>
                Sign In
              </Link>
              <Link to="/signup" className="btn btn-dark" onClick={() => setOpen(false)}>
                Get Started <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
