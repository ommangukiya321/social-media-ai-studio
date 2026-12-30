import { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Hash,
  Pencil,
  RefreshCw,
  X,
} from 'lucide-react';
import { Sparkle } from '../icons.jsx';
import useCopyToClipboard from '../../hooks/useCopyToClipboard.js';

function SunsetScene() {
  return (
    <svg className="cg-thumb-img" viewBox="0 0 300 260" preserveAspectRatio="xMidYMid slice" aria-label="Sunset over the ocean" role="img">
      <defs>
        <linearGradient id="cgSunsetSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6D6BD8" />
          <stop offset="0.35" stopColor="#C86DD7" />
          <stop offset="0.62" stopColor="#FF9A5A" />
          <stop offset="0.78" stopColor="#FFC46B" />
          <stop offset="1" stopColor="#FFE3A3" />
        </linearGradient>
        <linearGradient id="cgSunsetSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFB26B" />
          <stop offset="0.25" stopColor="#8A6BC1" />
          <stop offset="1" stopColor="#1B2A6B" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="300" height="170" fill="url(#cgSunsetSky)" />
      <circle cx="150" cy="168" r="34" fill="#FFD166" />
      <circle cx="150" cy="168" r="52" fill="#FFD166" opacity="0.28" />
      <rect x="0" y="168" width="300" height="92" fill="url(#cgSunsetSea)" />
      <ellipse cx="150" cy="196" rx="58" ry="7" fill="#FFD166" opacity="0.55" />
      <ellipse cx="135" cy="220" rx="34" ry="5" fill="#FFD166" opacity="0.4" />
      <ellipse cx="162" cy="240" rx="22" ry="4" fill="#FFD166" opacity="0.3" />
      <g fill="none" stroke="#2A1B4E" strokeWidth="2.4" strokeLinecap="round">
        <path d="M62 62 q7 -7 14 0 q7 -7 14 0" />
        <path d="M96 44 q6 -6 12 0 q6 -6 12 0" />
        <path d="M196 56 q6 -6 12 0 q6 -6 12 0" />
        <path d="M224 84 q5 -5 10 0 q5 -5 10 0" />
      </g>
      <g fill="#131338">
        <path d="M0 248 L118 182 L168 182 L168 192 L36 258 L0 258 Z" />
        <path d="M108 196 h12 v44 h-12 Z M88 204 h10 v38 h-10 Z M132 192 h11 v40 h-11 Z M62 220 h11 v38 h-11 Z" />
        <rect x="0" y="188" width="170" height="7" transform="rotate(19 0 192)" />
      </g>
    </svg>
  );
}

function SkeletonRows() {
  return (
    <div className="space-y-2.5" role="status" aria-live="polite" aria-label="Generating captions">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="cg-result-row" aria-hidden="true">
          <span className="pg-skeleton" style={{ width: 26, height: 26, borderRadius: '50%', flexShrink: 0 }} />
          <span className="pg-skeleton" style={{ width: `${88 - i * 9}%`, height: 14 }} />
          <span className="pg-skeleton" style={{ width: 90, height: 34, borderRadius: 10, flexShrink: 0 }} />
        </div>
      ))}
      <p className="sr-only">Generating your captions…</p>
    </div>
  );
}

export default function CaptionResults({ generator }) {
  const {
    status,
    captions,
    selectedId,
    setSelectedId,
    copiedId,
    hashtags,
    showHashtags,
    setShowHashtags,
    isSelectedSaved,
    isLoading,
    previewUrl,
    image,
    resultsRef,
    regenerate,
    updateCaption,
    copyCaption,
    downloadCaption,
    downloadAll,
    generateRelatedHashtags,
    toggleSaveSelected,
  } = generator;

  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');
  const { copied: hashtagsCopied, copy: copyHashtags } = useCopyToClipboard();

  const startEdit = (caption) => {
    setEditingId(caption.id);
    setDraft(caption.text);
    setSelectedId(caption.id);
  };

  const commitEdit = (id) => {
    const text = draft.trim();
    if (text) updateCaption(id, text);
    setEditingId(null);
    setDraft('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft('');
  };

  return (
    <section className="pg-card cg-card" aria-labelledby="cg-results-title" ref={resultsRef}>
      <span className="cg-card-tab">
        <Sparkle size={16} color="#FFD166" aria-hidden="true" />
        <span id="cg-results-title">Generated Results</span>
      </span>
      {captions.length > 0 && (
        <span className="cg-found-pill">{captions.length} Captions Found</span>
      )}

      <div className="cg-form-body">
        <div className="cg-results-grid">
          <div className="cg-thumb" aria-hidden={!image}>
            {image && previewUrl ? (
              <img src={previewUrl} alt={image.name || 'Uploaded preview'} className="cg-thumb-img" />
            ) : (
              <SunsetScene />
            )}
          </div>

          <div className="min-w-0">
            {isLoading ? (
              <SkeletonRows />
            ) : captions.length === 0 ? (
              <p className="cg-empty-text">No captions yet — fill the Input Form and hit Generate Captions.</p>
            ) : (
              <ol className="space-y-2.5">
                {captions.map((caption, index) => {
                  const isSelected = caption.id === selectedId;
                  const isCopied = caption.id === copiedId;
                  const isEditing = caption.id === editingId;
                  return (
                    <li
                      key={caption.id}
                      className={`cg-result-row ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedId(caption.id)}
                    >
                      <span className="cg-result-num" aria-hidden="true">{index + 1}</span>
                      {isEditing ? (
                        <>
                          <textarea
                            className="pg-input cg-edit-input"
                            value={draft}
                            rows={2}
                            autoFocus
                            aria-label={`Edit caption ${index + 1}`}
                            onChange={(e) => setDraft(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <span className="cg-row-actions">
                            <button
                              type="button"
                              className="cg-row-action is-save"
                              title="Save edit"
                              aria-label="Save edit"
                              onClick={(e) => {
                                e.stopPropagation();
                                commitEdit(caption.id);
                              }}
                            >
                              <Check size={16} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="cg-row-action"
                              title="Cancel edit"
                              aria-label="Cancel edit"
                              onClick={(e) => {
                                e.stopPropagation();
                                cancelEdit();
                              }}
                            >
                              <X size={16} aria-hidden="true" />
                            </button>
                          </span>
                        </>
                      ) : (
                        <>
                          <p className="cg-result-text">{caption.text}</p>
                          <span className="cg-row-actions">
                            <button
                              type="button"
                              className={`cg-row-action ${isCopied ? 'is-copied' : ''}`}
                              title={isCopied ? 'Copied!' : 'Copy caption'}
                              aria-label={isCopied ? 'Copied' : `Copy caption ${index + 1}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                copyCaption(caption);
                              }}
                            >
                              {isCopied ? <Check size={16} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                            </button>
                            <button
                              type="button"
                              className="cg-row-action"
                              title="Edit caption"
                              aria-label={`Edit caption ${index + 1}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                startEdit(caption);
                              }}
                            >
                              <Pencil size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="cg-row-action"
                              title="Download caption (.txt)"
                              aria-label={`Download caption ${index + 1}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                downloadCaption(caption, index);
                              }}
                            >
                              <Download size={15} aria-hidden="true" />
                            </button>
                          </span>
                        </>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>

        {showHashtags && hashtags.length > 0 && !isLoading && (
          <div className="cg-hashtags-panel" role="status">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="pg-font-head text-[15px] font-bold text-[#07194F]">Related Hashtags</h3>
              <span className="ml-auto flex gap-2">
                <button
                  type="button"
                  className={`cg-mini-btn ${hashtagsCopied ? 'is-copied' : ''}`}
                  onClick={() => copyHashtags(hashtags.join(' '))}
                >
                  {hashtagsCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  {hashtagsCopied ? 'Copied!' : 'Copy'}
                </button>
                <button type="button" className="cg-mini-btn" onClick={() => setShowHashtags(false)}>
                  <X size={14} aria-hidden="true" /> Hide
                </button>
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {hashtags.map((tag) => (
                <span key={tag} className="cg-hashtag-chip">{tag}</span>
              ))}
            </div>
          </div>
        )}

        <div className="cg-actions-bar">
          <button
            type="button"
            className="cg-action-btn"
            onClick={regenerate}
            disabled={isLoading}
          >
            <RefreshCw size={17} aria-hidden="true" /> Regenerate Captions
          </button>
          <button
            type="button"
            className="cg-action-btn"
            onClick={generateRelatedHashtags}
            disabled={isLoading || captions.length === 0}
          >
            <Hash size={17} aria-hidden="true" /> Generate Related Hashtags
          </button>
          <button
            type="button"
            className={`cg-action-btn ${isSelectedSaved ? 'is-saved' : ''}`}
            onClick={toggleSaveSelected}
            disabled={isLoading || captions.length === 0}
            title={isSelectedSaved ? 'Selected caption is saved — click to remove' : 'Save the selected caption'}
            aria-pressed={isSelectedSaved}
          >
            {isSelectedSaved ? <BookmarkCheck size={17} aria-hidden="true" /> : <Bookmark size={17} aria-hidden="true" />}
            Save Caption
          </button>
          <button
            type="button"
            className="cg-action-btn"
            onClick={downloadAll}
            disabled={isLoading || captions.length === 0 || status !== 'success'}
          >
            <Download size={17} aria-hidden="true" /> Download TXT
          </button>
        </div>
      </div>
    </section>
  );
}
