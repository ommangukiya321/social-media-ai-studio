import { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Eye,
  Hash,
  RefreshCw,
  Tag,
} from 'lucide-react';
import { Sparkle } from '../icons.jsx';
import useCopyToClipboard from '../../hooks/useCopyToClipboard.js';

function IdeasArt() {
  return (
    <div className="pi-thumb" aria-hidden="true">
      <svg className="pi-thumb-svg" viewBox="0 0 220 240" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="piThumbBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0A36B4" />
            <stop offset="1" stopColor="#04123F" />
          </linearGradient>
          <radialGradient id="piThumbBulb" cx="0.38" cy="0.3" r="0.95">
            <stop offset="0" stopColor="#FFF3C4" />
            <stop offset="0.5" stopColor="#FFD166" />
            <stop offset="1" stopColor="#FF8A00" />
          </radialGradient>
        </defs>
        <rect width="220" height="240" fill="url(#piThumbBg)" />
        <circle cx="110" cy="92" r="58" fill="#2684FF" opacity="0.28" />
        <g stroke="#FFB800" strokeWidth="4" strokeLinecap="round">
          <path d="M110 14v12" /><path d="M72 30l7 10" /><path d="M148 30l-7 10" />
        </g>
        <g transform="rotate(-10 48 84)">
          <rect x="28" y="62" width="40" height="44" rx="7" fill="#fff" />
          <rect x="36" y="74" width="24" height="5" rx="2.5" fill="#2684FF" />
          <rect x="36" y="84" width="18" height="5" rx="2.5" fill="#B9D2FF" />
          <rect x="36" y="94" width="21" height="5" rx="2.5" fill="#B9D2FF" />
        </g>
        <g transform="rotate(9 176 80)">
          <rect x="156" y="56" width="40" height="44" rx="7" fill="#fff" />
          <rect x="164" y="68" width="24" height="5" rx="2.5" fill="#2684FF" />
          <rect x="164" y="78" width="17" height="5" rx="2.5" fill="#B9D2FF" />
          <rect x="164" y="88" width="20" height="5" rx="2.5" fill="#B9D2FF" />
        </g>
        <path d="M110 44a30 30 0 0 1 18 54c-3 2.7-4.7 6-4.7 9.6H96.7c0-3.6-1.7-6.9-4.7-9.6A30 30 0 0 1 110 44Z" fill="url(#piThumbBulb)" />
        <rect x="100" y="112" width="20" height="6" rx="2" fill="#334155" />
        <path d="M52 136h116l-10 30H62Z" fill="#075BFA" />
        <path d="M52 136h116l-4 12H56Z" fill="#4D8FFF" />
        <path d="M62 166h96l8 44H54Z" fill="#053FA8" />
        <path d="M62 166h96v10H62Z" fill="#2684FF" opacity="0.8" />
        <path d="M54 136 36 118l24-8 14 14Z" fill="#2684FF" />
        <path d="M166 136l18-18-24-8-14 14Z" fill="#2684FF" />
      </svg>
      <span className="pi-thumb-caption">
        Creative Ideas
        <br />
        for Your Next Post!
      </span>
    </div>
  );
}

function IdeaRow({ idea, index, isOpen, onToggleDetails, caption, hashtags, onGenerateCaption, onGenerateHashtags, describe, style }) {
  const { copied, copy } = useCopyToClipboard();
  const fullTitle = `${idea.title} ${idea.emoji}`;

  return (
    <li className={`pi-idea-row ${isOpen ? 'is-open' : ''}`} style={style}>
      <div className="pi-idea-main">
        <span className="cg-result-num" aria-hidden="true">{index + 1}</span>
        <p className="pi-idea-title">{fullTitle}</p>
        <span className="pi-idea-actions">
          <button
            type="button"
            className={`pi-idea-btn ${isOpen ? 'is-active' : ''}`}
            onClick={onToggleDetails}
            aria-expanded={isOpen}
          >
            <Eye size={14} aria-hidden="true" /> View Details
          </button>
          <button type="button" className="pi-idea-btn" onClick={onGenerateCaption}>
            <Tag size={14} aria-hidden="true" /> Generate Caption
          </button>
          <button type="button" className="pi-idea-btn" onClick={onGenerateHashtags}>
            <Hash size={14} aria-hidden="true" /> Generate Hashtags
          </button>
          <button
            type="button"
            className={`cg-row-action ${copied ? 'is-copied' : ''}`}
            onClick={() => copy(fullTitle)}
            title={copied ? 'Copied!' : 'Copy idea'}
            aria-label={copied ? 'Copied' : `Copy idea ${index + 1}`}
          >
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          </button>
        </span>
      </div>

      {isOpen && (
        <div className="pi-idea-detail" role="status">
          <p>{describe(idea)}</p>
          {caption && (
            <div className="pi-idea-extra">
              <strong>Caption:</strong> {caption}
            </div>
          )}
          {hashtags && hashtags.length > 0 && (
            <div className="pi-idea-extra">
              <strong>Hashtags:</strong>{' '}
              <span className="pi-idea-tags">
                {hashtags.map((tag) => (
                  <span key={tag} className="cg-hashtag-chip">{tag}</span>
                ))}
              </span>
            </div>
          )}
          {!caption && !hashtags && (
            <p className="pi-idea-detail-hint">
              Use Generate Caption or Generate Hashtags above to create ready-to-post text for this idea.
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function SkeletonRows() {
  return (
    <div className="space-y-2.5" role="status" aria-live="polite" aria-label="Generating ideas">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="cg-result-row" aria-hidden="true">
          <span className="pg-skeleton" style={{ width: 26, height: 26, borderRadius: '50%', flexShrink: 0 }} />
          <span className="pg-skeleton" style={{ width: `${82 - i * 8}%`, height: 14 }} />
          <span className="pg-skeleton" style={{ width: 90, height: 34, borderRadius: 10, flexShrink: 0 }} />
        </div>
      ))}
      <p className="sr-only">Generating your post ideas…</p>
    </div>
  );
}

export default function PostIdeasResults({ generator }) {
  const {
    status,
    ideas,
    copyText,
    isSaved,
    isLoading,
    hasResults,
    resultsRef,
    regenerate,
    describe,
    captionForIdea,
    hashtagsForIdea,
    toggleSaveIdeas,
    downloadIdeas,
  } = generator;

  const [openId, setOpenId] = useState(null);
  const [captions, setCaptions] = useState({});
  const [hashtags, setHashtags] = useState({});
  const { copied: allCopied, copy: copyAll } = useCopyToClipboard();

  const handleGenerateCaption = (idea) => {
    setOpenId(idea.id);
    setCaptions((prev) => (prev[idea.id] ? prev : { ...prev, [idea.id]: captionForIdea(idea) }));
  };

  const handleGenerateHashtags = (idea) => {
    setOpenId(idea.id);
    setHashtags((prev) => (prev[idea.id] ? prev : { ...prev, [idea.id]: hashtagsForIdea(idea) }));
  };

  return (
    <section className="pg-card cg-card" aria-labelledby="pi-results-title" ref={resultsRef}>
      <span className="cg-card-tab">
        <Sparkle size={16} color="#FFD166" aria-hidden="true" />
        <span id="pi-results-title">Generated Ideas</span>
      </span>
      {ideas.length > 0 && <span className="cg-found-pill">{ideas.length} Ideas Found</span>}

      <div className="cg-form-body">
        <div className="cg-results-grid pi-results-grid">
          <IdeasArt />

          <div className="min-w-0">
            {isLoading ? (
              <SkeletonRows />
            ) : !hasResults ? (
              <p className="cg-empty-text">No ideas yet — fill the Input Form and hit Generate Ideas.</p>
            ) : (
              <ol className="space-y-2.5">
                {ideas.map((idea, index) => (
                  <IdeaRow
                    key={idea.id}
                    idea={idea}
                    index={index}
                    style={{ animationDelay: `${Math.min(index * 70, 560)}ms` }}
                    isOpen={openId === idea.id}
                    onToggleDetails={() => setOpenId((prev) => (prev === idea.id ? null : idea.id))}
                    caption={captions[idea.id]}
                    hashtags={hashtags[idea.id]}
                    onGenerateCaption={() => handleGenerateCaption(idea)}
                    onGenerateHashtags={() => handleGenerateHashtags(idea)}
                    describe={describe}
                  />
                ))}
              </ol>
            )}
          </div>
        </div>

        <div className="cg-actions-bar">
          <button type="button" className="cg-action-btn" onClick={regenerate} disabled={isLoading}>
            <RefreshCw size={17} aria-hidden="true" /> Regenerate Ideas
          </button>
          <button
            type="button"
            className={`cg-action-btn ${isSaved ? 'is-saved' : ''}`}
            onClick={toggleSaveIdeas}
            disabled={isLoading || ideas.length === 0}
            aria-pressed={isSaved}
            title={isSaved ? 'These ideas are saved — click to remove' : 'Save these ideas'}
          >
            {isSaved ? <BookmarkCheck size={17} aria-hidden="true" /> : <Bookmark size={17} aria-hidden="true" />}
            {isSaved ? 'Saved' : 'Save Ideas'}
          </button>
          <button
            type="button"
            className={`cg-action-btn ${allCopied ? 'is-copied' : ''}`}
            onClick={() => copyAll(copyText)}
            disabled={isLoading || ideas.length === 0}
          >
            {allCopied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
            {allCopied ? 'Copied!' : 'Copy Ideas'}
          </button>
          <button type="button" className="cg-action-btn" onClick={downloadIdeas} disabled={isLoading || ideas.length === 0 || status !== 'success'}>
            <Download size={17} aria-hidden="true" /> Download Ideas
          </button>
        </div>
      </div>
    </section>
  );
}
