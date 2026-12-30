import { useState } from 'react';
import { StarRating } from './icons';

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Content Creator',
    quote: '“Create AI has completely changed my content creation workflow. Super easy and powerful!”',
    img: 'https://randomuser.me/api/portraits/women/65.jpg',
    initials: 'PS',
  },
  {
    name: 'Rohit Mehta',
    role: 'Digital Marketer',
    quote: '“Amazing tools! The hashtags generator and ideas feature are my favorites.”',
    img: 'https://randomuser.me/api/portraits/men/32.jpg',
    initials: 'RM',
  },
  {
    name: 'Sneha Kapoor',
    role: 'Influencer',
    quote: '“Simple, fast and so useful. Highly recommended!”',
    img: 'https://randomuser.me/api/portraits/women/44.jpg',
    initials: 'SK',
  },
];

function Avatar({ t }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="avatar" aria-hidden="true">
      <span className="avatar-initials">{t.initials}</span>
      {!failed && <img src={t.img} alt="" loading="lazy" onError={() => setFailed(true)} />}
    </span>
  );
}

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const next = () => setIndex((i) => (i + 1) % TESTIMONIALS.length);
  const prev = () => setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  const ordered = TESTIMONIALS.map((_, i) => TESTIMONIALS[(index + i) % TESTIMONIALS.length]);

  return (
    <section className="section testimonials" id="testimonials">
      <div className="container">
        <div className="section-head reveal">
          <span className="section-badge">✦ What Our Users Say</span>
          <h2>
            Loved by Creators{' '}
            <span className="grad-word">
              Worldwide
              <svg className="word-underline" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 10 C30 3 55 12 82 7 C95 5 108 6 117 8" fill="none" stroke="#2684FF" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h2>
        </div>

        <div className="testimonial-shell reveal">
          <button type="button" className="carousel-btn prev" onClick={prev} aria-label="Previous testimonials">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>

          <div className="testimonial-track" key={index}>
            {ordered.map((t, i) => (
              <article className={`testimonial-card ${i === 0 ? 'is-first' : ''}`} key={t.name}>
                <Avatar t={t} />
                <div className="testimonial-body">
                  <p>{t.quote}</p>
                  <h3>{t.name}</h3>
                  <span className="testimonial-role">{t.role}</span>
                  <StarRating />
                </div>
              </article>
            ))}
          </div>

          <button type="button" className="carousel-btn next" onClick={next} aria-label="Next testimonials">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 12h16M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>

        <div className="testimonial-dots">
          {TESTIMONIALS.map((t, i) => (
            <button
              type="button"
              key={t.name}
              className={`dot ${i === index ? 'active' : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`Show testimonial from ${t.name}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
