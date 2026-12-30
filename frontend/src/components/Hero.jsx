import { useState } from 'react';
import use3DTilt from '../hooks/use3DTilt.js';
import { Sparkle, ArrowRight, PlayIcon } from './icons';

function WaveBand({ className = '' }) {
  return (
    <svg className={`wave-band ${className}`} viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 120 C240 40 420 190 720 130 C1020 70 1180 170 1440 90 L1440 220 L0 220 Z" fill="#2684FF" opacity="0.12" />
      <path d="M0 160 C280 90 520 210 820 150 C1100 95 1260 190 1440 140 L1440 220 L0 220 Z" fill="#4D8FFF" opacity="0.14" />
      <path d="M0 196 C320 140 640 220 960 175 C1180 145 1330 195 1440 180 L1440 220 L0 220 Z" fill="#075BFA" opacity="0.09" />
    </svg>
  );
}

function HeroVisual() {
  const { ref, tilt, handlers } = use3DTilt({ max: 6 });
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="hero-visual-stage" aria-hidden="true">
      <div className="hero-glow" />
      <Sparkle size={26} color="#075BFA" className="deco-sparkle s1" />
      <Sparkle size={18} color="#4D8FFF" className="deco-sparkle s2" />
      <div
        ref={ref}
        className="hero-visual-frame"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          '--gx': `${tilt.gx}%`,
          '--gy': `${tilt.gy}%`,
        }}
        {...handlers}
      >
        {!imgFailed ? (
          <img
            src="/assets/banners/hero-workspace.jpg"
            alt="Create AI futuristic social media workspace"
            className="hero-visual-img"
            fetchPriority="high"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="hero-visual-fallback">
            <span>Create AI</span>
          </div>
        )}
        <div className="hero-visual-glare" />
        <div className="hero-floating-pill hero-pill-top">
          <Sparkle size={13} color="#FFD166" />
          <span>6 AI Generators Ready</span>
        </div>
        <div className="hero-floating-pill hero-pill-bottom">
          <span className="hero-live-dot" />
          <span>Prompt Engine + Gemini AI</span>
        </div>
      </div>
    </div>
  );
}

export default function Hero({ onWatchDemo }) {
  return (
    <section className="hero" id="home">
      <WaveBand className="hero-wave" />
      <div className="container hero-grid">
        <div className="hero-copy reveal reveal-left">
          <span className="hero-badge">
            <Sparkle size={14} color="#FFB800" />
            AI-Powered Social Media Toolkit
          </span>
          <h1>
            Create Amazing
            <br />
            Social Media Content
            <br />
            with{' '}
            <span className="grad-word">
              AI.
              <svg className="word-underline" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 10 C30 3 55 12 82 7 C95 5 108 6 117 8" fill="none" stroke="#2684FF" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="hero-desc">
            Generate posts, AI images, captions, hashtags, rewrite content, and discover fresh ideas — powered by our Centralized Prompt Engine in one sleek workspace.
          </p>
          <div className="hero-actions">
            <a href="#features" className="btn btn-primary">
              <Sparkle size={15} color="#fff" />
              Start Creating
              <ArrowRight size={16} />
            </a>
            <button type="button" className="btn btn-outline" onClick={onWatchDemo}>
              <span className="play-circle"><PlayIcon size={13} /></span>
              Watch Demo
            </button>
          </div>
          <div className="hero-trust-row">
            <span className="hero-trust-pill">⚡ Instant Generation</span>
            <span className="hero-trust-pill">🎨 Custom 3D Visuals</span>
            <span className="hero-trust-pill">🔒 Safe Prompt Validation</span>
          </div>
        </div>

        <div className="reveal reveal-right" style={{ transitionDelay: '0.1s' }}>
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
