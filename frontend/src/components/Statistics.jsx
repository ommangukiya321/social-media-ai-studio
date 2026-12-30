import { useEffect, useRef, useState } from 'react';
import { UsersIcon, RocketMiniIcon, StarBadgeIcon, Sparkle } from './icons';

function useCounter(target, started, duration = 1700) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!started) return undefined;
    let raf;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, target, duration]);
  return value;
}

function Stat({ Icon, value, format, label, started }) {
  const v = useCounter(value, started);
  return (
    <div className="stat-item">
      <span className="stat-icon"><Icon size={46} /></span>
      <span className="stat-value">{format(v)}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function BarChart() {
  const bars = [
    { x: 8, h: 34 },
    { x: 44, h: 52 },
    { x: 80, h: 76 },
    { x: 116, h: 104 },
  ];
  return (
    <svg className="bar-chart" viewBox="0 0 170 150" aria-hidden="true">
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6EA8FF" /><stop offset="1" stopColor="#075BFA" />
        </linearGradient>
      </defs>
      <ellipse cx="85" cy="140" rx="78" ry="9" fill="#04123F" opacity="0.45" />
      {bars.map((b, i) => (
        <g key={i} className="bar-anim" style={{ animationDelay: `${i * 0.18}s`, transformOrigin: `${b.x + 14}px 138px` }}>
          <polygon points={`${b.x},${138 - b.h} ${b.x + 8},${130 - b.h} ${b.x + 36},${130 - b.h} ${b.x + 28},${138 - b.h}`} fill="#9DC2FF" />
          <polygon points={`${b.x + 28},${138 - b.h} ${b.x + 36},${130 - b.h} ${b.x + 36},${130} ${b.x + 28},${138}`} fill="#053FA8" />
          <rect x={b.x} y={138 - b.h} width="28" height={b.h} fill="url(#barGrad)" />
        </g>
      ))}
      <path d="M8 108 C50 84 84 66 128 30" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" className="chart-line" />
      <path d="M114 22l18 4-6 17" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Statistics() {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { setStarted(true); obs.disconnect(); } }),
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section className="section stats-section" id="about">
      <div className="container">
        <div className="stats-banner reveal" ref={ref}>
          <Sparkle size={18} color="#4D8FFF" className="banner-sparkle bs1" />
          <Sparkle size={12} color="#fff" className="banner-sparkle bs2" />
          <div className="stats-left">
            <span className="banner-badge">✦ Our Impact</span>
            <h2>Trusted by Thousands<br />of Content Creators</h2>
            <p>Join a growing community of creators, marketers and businesses.</p>
            <svg className="stats-arrow" width="86" height="34" viewBox="0 0 86 34" fill="none" aria-hidden="true">
              <path d="M4 8 C30 26 52 28 76 20" stroke="#4D8FFF" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" />
              <path d="M66 11l12 8-13 6" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>

          <div className="stats-grid">
            <Stat Icon={UsersIcon} value={50} format={(v) => `${Math.round(v)}K+`} label="Happy Users" started={started} />
            <Stat Icon={RocketMiniIcon} value={1} format={(v) => `${v >= 0.95 ? '1' : v.toFixed(1)}M+`} label="Posts Generated" started={started} />
            <Stat Icon={StarBadgeIcon} value={4.9} format={(v) => `${v.toFixed(1)}/5`} label="User Rating" started={started} />
            <div className="stat-chart">
              <BarChart />
              <span className="stat-label">Creator Growth</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
