import { useState } from 'react';
import use3DTilt from '../../hooks/use3DTilt.js';
import useTypewriter from '../../hooks/useTypewriter.js';
import {
  ArrowRight,
  BulbIcon3D,
  CameraIcon3D,
  HashtagIcon3D,
  ImageIcon3D,
  PencilIcon3D,
  RefreshIcon3D,
  Sparkle,
} from '../icons.jsx';

const VARIANTS = {
  'post-generator': {
    Icon: PencilIcon3D,
    banner: null,
    icon3d: '/assets/icons-3d/icon-post.jpg',
    typed: [
      'Generate engaging posts in seconds',
      'Choose platform, tone and style',
      'Regenerate for a fresh set',
      'Edit any result anytime',
    ],
    cta: 'Open Post Generator',
    formId: 'pg-input-card',
  },
  'caption-generator': {
    Icon: CameraIcon3D,
    banner: null,
    icon3d: '/assets/icons-3d/icon-caption.jpg',
    typed: [
      'Captions for every photo',
      'Pick tone, length and style',
      'Regenerate for variety',
      'Edit any caption anytime',
    ],
    cta: 'Open Caption Generator',
    formId: 'cg-input-card',
  },
  'image-generator': {
    Icon: ImageIcon3D,
    banner: '/assets/banners/banner-image-generator.jpg',
    icon3d: null,
    typed: [
      'Images from a single prompt',
      'Adjust size, style and effects',
      'Refresh to get new visuals',
      'Browse your generated gallery',
    ],
    cta: 'Open Image Generator',
    formId: 'ig-input-card',
  },
  'hashtag-generator': {
    Icon: HashtagIcon3D,
    banner: '/assets/banners/banner-hashtag-generator.jpg',
    icon3d: null,
    typed: [
      'Trending hashtags for your topic',
      'Pick platforms, type and count',
      'Regenerate for variety',
      'Save and download your picks',
    ],
    cta: 'Open Hashtag Generator',
    formId: 'hg-input-card',
  },
  'post-rewriter': {
    Icon: RefreshIcon3D,
    banner: null,
    icon3d: null,
    typed: [
      'Professional. Polished. Ready to post.',
      'Friendly, warm and engaging.',
      'Punchy, concise and scroll-stopping.',
      'Formal, clear and confident.',
    ],
    cta: 'Rewrite a Post',
    formId: 'pr-input-card',
  },
  'post-ideas-generator': {
    Icon: BulbIcon3D,
    banner: '/assets/banners/banner-post-ideas.jpg',
    icon3d: null,
    typed: [
      '5 AI Tools Every Creator Needs',
      'Behind the Scenes: My Process',
      '10 Ideas People Are Saving Right Now',
      'Myth vs Fact — What Is Actually True?',
    ],
    cta: 'Generate Ideas',
    formId: 'pi-input-card',
  },
};

function TypedLine({ lines }) {
  const typed = useTypewriter(lines);
  return (
    <>
      {typed}
      <span className="b3d-caret" />
    </>
  );
}

export default function Banner3D({ variant = 'post-generator' }) {
  const cfg = VARIANTS[variant] || VARIANTS['post-generator'];
  const { Icon } = cfg;
  const { ref, tilt, handlers } = use3DTilt({ max: 7 });
  const [bannerFailed, setBannerFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  const goToForm = () => {
    const form = document.getElementById(cfg.formId);
    form?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      const el = form?.querySelector('input, textarea, select');
      el?.focus({ preventScroll: true });
    }, 600);
  };

  return (
    <div className="b3d-scene">
      <div
        ref={ref}
        className="b3d-card"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          '--gx': `${tilt.gx}%`,
          '--gy': `${tilt.gy}%`,
        }}
        {...handlers}
      >
        {cfg.banner && !bannerFailed && (
          <img
            src={cfg.banner}
            alt=""
            className="b3d-banner-img"
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            onError={() => setBannerFailed(true)}
          />
        )}
        <span className="b3d-scrim" aria-hidden="true" />
        <span className="b3d-glow" aria-hidden="true" />
        <span className="b3d-glare" aria-hidden="true" />

        <div className="b3d-content">
          <div className="b3d-icon-wrap" aria-hidden="true">
            {cfg.icon3d && !iconFailed ? (
              <img
                src={cfg.icon3d}
                alt=""
                className="b3d-icon-img"
                loading="lazy"
                decoding="async"
                onError={() => setIconFailed(true)}
              />
            ) : (
              <Icon size={58} />
            )}
          </div>

          <p className="b3d-typed" aria-hidden="true">
            <TypedLine lines={cfg.typed} />
          </p>

          <button type="button" className="b3d-cta" onClick={goToForm}>
            {cfg.cta}
            <ArrowRight size={14} />
          </button>
        </div>

        <Sparkle size={15} color="#FFD166" className="b3d-sparkle s1" />
        <Sparkle size={11} color="#8FB6FF" className="b3d-sparkle s2" />
      </div>
    </div>
  );
}
