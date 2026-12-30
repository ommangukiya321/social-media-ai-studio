import { useRef, useState } from 'react';
import { Check, Heart, MessageCircle, Send, Sparkles } from 'lucide-react';
import { ArrowRight, ImageIcon3D, LogoMark, Sparkle } from './icons';
import { EFFECT_ICONS, POST_IMAGE_EFFECTS, getPostImageEffect } from './postImageEffects';

function DemoScene({ effect }) {
  return (
    <svg
      className="hpi-scene"
      viewBox="0 0 600 420"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Demo post image: sunset mountains over a lake"
      style={{ filter: effect.filter }}
    >
      <defs>
        <linearGradient id="hpiSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE9B8" />
          <stop offset="0.45" stopColor="#FFB37A" />
          <stop offset="1" stopColor="#F43F5E" />
        </linearGradient>
        <radialGradient id="hpiSun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF3C4" />
          <stop offset="0.55" stopColor="#FFC93C" />
          <stop offset="1" stopColor="#FF7A18" />
        </radialGradient>
        <linearGradient id="hpiLake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF9E7A" />
          <stop offset="1" stopColor="#2684FF" />
        </linearGradient>
      </defs>
      <rect width="600" height="420" fill="url(#hpiSky)" />
      <circle cx="425" cy="165" r="78" fill="#FFB800" opacity="0.22" />
      <circle cx="425" cy="165" r="46" fill="url(#hpiSun)" />
      <g fill="#fff" opacity="0.55">
        <ellipse cx="130" cy="80" rx="62" ry="16" />
        <ellipse cx="170" cy="68" rx="42" ry="13" />
        <ellipse cx="500" cy="60" rx="52" ry="13" opacity="0.7" />
      </g>
      <g stroke="#24365E" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.75">
        <path d="M92 118q10-10 20 0q10-10 20 0" />
        <path d="M150 142q8-8 16 0q8-8 16 0" />
      </g>
      <path d="M0 250 140 130l90 84 70-62 130 104v44H0Z" fill="#7C3AED" opacity="0.75" />
      <path d="M0 300 180 180l120 96 110-78 190 118v104H0Z" fill="#2684FF" />
      <path d="M0 340c120-26 220 14 330-6s180-16 270 6v80H0Z" fill="#053FA8" />
      <rect y="336" width="600" height="84" fill="url(#hpiLake)" opacity="0.35" />
      <ellipse cx="425" cy="352" rx="58" ry="9" fill="#FFE9B8" opacity="0.8" />
      <ellipse cx="425" cy="374" rx="34" ry="6" fill="#FFE9B8" opacity="0.55" />
      <path d="M60 372c40-8 80 6 120-2" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.5" />
    </svg>
  );
}

function EffectTile({ effect, selected, onSelect }) {
  const Icon = EFFECT_ICONS[effect.id] || Sparkles;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(effect.id)}
      className={`hpi-tile ${selected ? 'is-selected' : ''}`}
    >
      <span className="hpi-bubble" style={{ background: effect.bubble }} aria-hidden="true">
        <Icon size={18} color="#fff" />
      </span>
      <span className="hpi-tile-label">{effect.label}</span>
      {selected && (
        <span className="hpi-tile-check" aria-hidden="true">
          <Check size={11} strokeWidth={3.4} />
        </span>
      )}
    </button>
  );
}

const POINTS = [
  'Preview a post image with glossy 3D effects',
  'Apply effects — Vibrant, Warm Sunset, Vintage and more',
  'Hover the image to tilt it in 3D',
];

export default function HomePostImage({ onTry }) {
  const [effectId, setEffectId] = useState('vibrant');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const tiltRef = useRef(null);
  const effect = getPostImageEffect(effectId);

  const onTiltMove = (e) => {
    const el = tiltRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ rx: (0.5 - py) * 9, ry: (px - 0.5) * 11, gx: px * 100, gy: py * 100, active: true });
  };
  const onTiltLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <section className="section hpi-section" id="post-image" aria-labelledby="hpi-title">
      <div className="container hpi-grid">
        <div className="hpi-copy reveal reveal-left">
          <div className="hpi-badge-row">
            <span className="section-badge">✦ Post Image Demo</span>
            <span className="hpi-new-pill">New</span>
          </div>
          <div className="hpi-title-row">
            <span className="hpi-hero-icon" aria-hidden="true">
              <ImageIcon3D size={92} />
            </span>
            <h2 id="hpi-title">
              Add a <span className="grad-word">3D-Effect Image</span>
              <br />
              to Every Post
            </h2>
          </div>
          <p className="hpi-desc">
            See how a post image with a glossy 3D effect looks in a live post preview.
            Pick an effect and hover the image to tilt it in 3D.
          </p>
          <ul className="hpi-points">
            {POINTS.map((point) => (
              <li key={point}>
                <span className="hpi-check" aria-hidden="true">
                  <Check size={13} strokeWidth={3.4} />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="hpi-actions">
            <button type="button" className="btn btn-primary" onClick={onTry}>
              <Sparkle size={15} color="#fff" />
              Try Image Generator
              <ArrowRight size={16} />
            </button>
          </div>
          <p className="hpi-note">This is a live demo — pick an effect and hover the image to tilt it in 3D.</p>
        </div>

        <div className="hpi-demo reveal reveal-right">
          <div className="hpi-card">
            <div className="hpi-card-head">
              <LogoMark size={46} />
              <div>
                <p className="hpi-name">
                  Create AI
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-label="Verified account">
                    <path d="M12 1.8 14.5 4l3.2-.3 1 3.1 3 1.2-1.1 3 1.1 3-3 1.2-1 3.1-3.2-.3L12 20.2 9.5 18l-3.2.3-1-3.1-3-1.2 1.1-3L2.3 8l3-1.2 1-3.1 3.2.3Z" fill="#075BFA" />
                    <path d="m8.6 12.3 2.3 2.3 4.6-4.9" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </p>
                <p className="hpi-handle">@createai.official</p>
              </div>
            </div>
            <p className="hpi-post-text">Golden hour, mountain views — this is your sign to plan that trip. Where are you headed next?</p>

            <div className="hpi-tilt-stage">
              <div
                ref={tiltRef}
                className={`hpi-tilt ${tilt.active ? 'is-tilting' : ''}`}
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  '--glare-x': `${tilt.gx}%`,
                  '--glare-y': `${tilt.gy}%`,
                }}
                onMouseMove={onTiltMove}
                onMouseLeave={onTiltLeave}
              >
                <DemoScene effect={effect} />
                <span className="hpi-overlay" style={{ background: effect.overlay }} aria-hidden="true" />
                <span className="hpi-glare" aria-hidden="true" />
                <span className="hpi-shine" aria-hidden="true" />
                <span className="hpi-chip">
                  <Sparkles size={13} aria-hidden="true" /> {effect.label} effect
                </span>
              </div>
            </div>

            <p className="hpi-tags">#travel #goldenhour #wanderlust #createai</p>
            <div className="hpi-engagement" aria-hidden="true">
              <span>
                <Heart size={17} /> 246
              </span>
              <span>
                <MessageCircle size={17} /> 38
              </span>
              <span>
                <Send size={16} /> Share
              </span>
            </div>
          </div>

          <div className="hpi-effects">
            <span className="hpi-effects-title" id="hpi-effects-label">
              Try a 3D effect
            </span>
            <div className="hpi-tiles" role="radiogroup" aria-labelledby="hpi-effects-label">
              {POST_IMAGE_EFFECTS.map((e) => (
                <EffectTile key={e.id} effect={e} selected={effectId === e.id} onSelect={setEffectId} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
