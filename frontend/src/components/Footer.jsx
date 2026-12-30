import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark, FacebookGlyph, XGlyph, InstagramGlyph, YoutubeGlyph, LinkedInGlyph, ArrowRight } from './icons';

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'About', href: '#about' },
  { label: 'Contact', to: '/contact' },
];

const TOOLS = ['Post Generator', 'Caption Generator', 'Image Generator', 'Hashtag Generator', 'Post Rewriter', 'Post Ideas Generator'];

const SOCIALS = [
  { label: 'Facebook', Icon: FacebookGlyph },
  { label: 'X', Icon: XGlyph },
  { label: 'Instagram', Icon: InstagramGlyph },
  { label: 'YouTube', Icon: YoutubeGlyph },
  { label: 'LinkedIn', Icon: LinkedInGlyph },
];

export default function Footer({ onTool }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const subscribe = (e) => {
    e.preventDefault();
    if (!isValidEmail(email.trim())) {
      setStatus('Please enter a valid email address.');
      return;
    }
    setStatus(`Thanks for subscribing! Updates will be sent to ${email.trim()}.`);
    setEmail('');
  };

  return (
    <footer className="footer" id="contact">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a href="#home" className="brand brand-light" aria-label="Create AI home">
            <LogoMark size={42} />
            <span className="brand-name">Create <span className="brand-ai">AI</span></span>
          </a>
          <p>Create. Engage. Grow.</p>
        </div>

        <nav aria-label="Quick links">
          <h3>Quick Links</h3>
          <ul>
            {QUICK_LINKS.map((l) => (
              <li key={l.label}>
                {l.to ? <Link to={l.to}>{l.label}</Link> : <a href={l.href}>{l.label}</a>}
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Our tools">
          <h3>Our Tools</h3>
          <ul>
            {TOOLS.map((t) => (
              <li key={t}>
                <button type="button" onClick={() => onTool && onTool(t)}>{t}</button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3>Follow Us</h3>
          <div className="social-row">
            {SOCIALS.map(({ label, Icon }) => (
              <a key={label} href="#contact" className="social-btn" aria-label={`Create AI on ${label}`} onClick={(e) => e.preventDefault()}>
                <Icon size={17} />
              </a>
            ))}
          </div>
        </div>

        <div className="footer-newsletter">
          <h3>Subscribe to our Newsletter</h3>
          <p>Get the latest updates and tips.</p>
          <form className="newsletter-form" onSubmit={subscribe} noValidate>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setStatus(''); }}
              placeholder="Enter your email"
              aria-label="Email address"
            />
            <button type="submit" aria-label="Subscribe">
              <ArrowRight size={17} />
            </button>
          </form>
          {status && <p className={`newsletter-status ${status.startsWith('Thanks') ? 'ok' : 'err'}`}>{status}</p>}
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© 2026 Create AI. All rights reserved.</p>
        <div className="footer-legal">
          <a href="#contact">Privacy Policy</a>
          <span aria-hidden="true">|</span>
          <a href="#contact">Terms of Service</a>
          <span aria-hidden="true">|</span>
          <Link to="/contact">Support</Link>
        </div>
      </div>
    </footer>
  );
}
