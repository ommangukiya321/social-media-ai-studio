import { useState } from 'react';
import { ArrowRight } from './icons';
import { FEATURES } from './featuresData';

function FeatureIcon({ feature }) {
  const [failed, setFailed] = useState(false);
  if (feature.icon3d && !failed) {
    return (
      <span className="feature-icon-3d">
        <img
          src={feature.icon3d}
          alt=""
          className="feature-icon-img"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }
  const Fallback = feature.Icon;
  return (
    <span className="feature-icon">
      <Fallback size={82} />
    </span>
  );
}

export default function Features({ onTry }) {
  return (
    <section className="section features" id="features">
      <div className="container">
        <div className="section-head reveal">
          <span className="section-badge">✦ Our Powerful Features</span>
          <h2>
            Everything You Need to{' '}
            <span className="grad-word">
              Boost
              <svg className="word-underline" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 10 C30 3 55 12 82 7 C95 5 108 6 117 8" fill="none" stroke="#2684FF" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
            <br />
            Your Social Media Presence
          </h2>
        </div>

        <div className="features-grid features-grid-6">
          {FEATURES.map((f, i) => (
            <article
              className="feature-card reveal"
              style={{ transitionDelay: `${i * 0.07}s` }}
              key={f.id}
              onClick={() => onTry(f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onTry(f);
                }
              }}
            >
              <FeatureIcon feature={f} />
              <span className="feature-num">{f.num}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <button
                type="button"
                className="btn btn-dark btn-sm feature-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onTry(f);
                }}
              >
                Try Now <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
