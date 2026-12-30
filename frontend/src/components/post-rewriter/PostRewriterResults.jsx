import { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Pencil,
  RefreshCw,
  Scale,
  X,
} from 'lucide-react';
import { Sparkle } from '../icons.jsx';
import useCopyToClipboard from '../../hooks/useCopyToClipboard.js';

function SkeletonRows() {
  return (
    <div className="space-y-2.5" role="status" aria-live="polite" aria-label="Rewriting your post">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="cg-result-row" aria-hidden="true">
          <span className="pg-skeleton" style={{ width: 26, height: 26, borderRadius: '50%', flexShrink: 0 }} />
          <span className="pg-skeleton" style={{ width: `${88 - i * 9}%`, height: 14 }} />
          <span className="pg-skeleton" style={{ width: 90, height: 34, borderRadius: 10, flexShrink: 0 }} />
        </div>
      ))}
      <p className="sr-only">Rewriting your post…</p>
    </div>
  );
}

export default function PostRewriterResults({ generator }) {
  const {
    originalPost,
    status,
    rewrites,
    selectedId,
    setSelectedId,
    selectedRewrite,
    selectedIndex,
    copiedId,
    copyAllText,
    isSelectedSaved,
    isLoading,
    hasResults,
    resultsRef,
    regenerate,
    updateRewrite,
    copyRewrite,
    downloadRewrite,
    downloadSelected,
    toggleSaveSelected,
  } = generator;

  const [compareOn, setCompareOn] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');
  const { copied: allCopied, copy: copyAll } = useCopyToClipboard();

  const startEdit = (rewrite) => {
    setEditingId(rewrite.id);
    setDraft(rewrite.text);
    setSelectedId(rewrite.id);
  };

  const commitEdit = (id) => {
    const text = draft.trim();
    if (text) updateRewrite(id, text);
    setEditingId(null);
    setDraft('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft('');
  };

  const disabledActions = isLoading || rewrites.length === 0;

  return (
    <section className="pg-card cg-card" aria-labelledby="pr-results-title" ref={resultsRef}>
      <span className="cg-card-tab">
        <Sparkle size={16} color="#FFD166" aria-hidden="true" />
        <span id="pr-results-title">Generated Results</span>
      </span>
      {rewrites.length > 0 && (
        <span className="cg-found-pill">{rewrites.length} Rewritten Posts</span>
      )}

      <div className="cg-form-body">
        <div className="pr-results-grid">
          {}
          <div className="min-w-0">
            <div className="pr-compare-head">
              <span className="pr-compare-title">
                <Scale size={18} className="text-[#075BFA]" aria-hidden="true" />
                Compare: Original vs Rewritten
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={compareOn}
                aria-label="Compare original vs rewritten post"
                className={`pr-switch ${compareOn ? 'is-on' : ''}`}
                onClick={() => setCompareOn((v) => !v)}
              >
                <span className="pr-switch-knob" aria-hidden="true" />
              </button>
            </div>

            {compareOn && (
              <div className="pr-compare-boxes">
                <div className="pr-compare-box">
                  <span className="pr-compare-label is-original">Original Post</span>
                  <p className="pr-compare-text">{originalPost.trim() || 'Your original post will appear here.'}</p>
                </div>
                <span className="pr-compare-arrow" aria-hidden="true">
                  <ArrowRight size={18} />
                </span>
                <div className="pr-compare-box">
                  <span className="pr-compare-label is-rewritten">
                    Rewritten Post (Option {selectedIndex + 1})
                  </span>
                  <p className="pr-compare-text">
                    {isLoading ? 'Rewriting…' : selectedRewrite?.text || 'Your rewritten post will appear here.'}
                  </p>
                </div>
              </div>
            )}

            <div className="pr-actions-row">
              <button type="button" className="cg-action-btn pr-action-btn" onClick={regenerate} disabled={disabledActions}>
                <RefreshCw size={16} aria-hidden="true" /> Regenerate
              </button>
              <button
                type="button"
                className={`cg-action-btn pr-action-btn ${isSelectedSaved ? 'is-saved' : ''}`}
                onClick={toggleSaveSelected}
                disabled={disabledActions}
                aria-pressed={isSelectedSaved}
                title={isSelectedSaved ? 'Selected rewrite is saved — click to remove' : 'Save the selected rewrite'}
              >
                {isSelectedSaved ? <BookmarkCheck size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
                {isSelectedSaved ? 'Saved' : 'Save Post'}
              </button>
              <button
                type="button"
                className="cg-action-btn pr-action-btn"
                onClick={downloadSelected}
                disabled={disabledActions || status !== 'success'}
              >
                <Download size={16} aria-hidden="true" /> Download Post
              </button>
              <button
                type="button"
                className={`cg-action-btn pr-action-btn pr-copy-all-btn ${allCopied ? 'is-copied' : ''}`}
                onClick={() => copyAll(copyAllText)}
                disabled={disabledActions}
              >
                {allCopied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {allCopied ? 'Copied!' : 'Copy All'}
              </button>
            </div>
          </div>

          {}
          <div className="min-w-0">
            {isLoading ? (
              <SkeletonRows />
            ) : !hasResults ? (
              <p className="cg-empty-text">No rewrites yet — paste your post above and hit Rewrite Post.</p>
            ) : (
              <ol className="space-y-2.5">
                {rewrites.map((rewrite, index) => {
                  const isSelected = rewrite.id === selectedId;
                  const isCopied = rewrite.id === copiedId;
                  const isEditing = rewrite.id === editingId;
                  return (
                    <li
                      key={rewrite.id}
                      className={`cg-result-row ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedId(rewrite.id)}
                    >
                      <span className="cg-result-num" aria-hidden="true">{index + 1}</span>
                      {isEditing ? (
                        <>
                          <textarea
                            className="pg-input cg-edit-input"
                            value={draft}
                            rows={3}
                            autoFocus
                            aria-label={`Edit rewritten post ${index + 1}`}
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
                                commitEdit(rewrite.id);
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
                          <p className="cg-result-text">{rewrite.text}</p>
                          <span className="cg-row-actions">
                            <button
                              type="button"
                              className={`cg-row-action ${isCopied ? 'is-copied' : ''}`}
                              title={isCopied ? 'Copied!' : 'Copy rewrite'}
                              aria-label={isCopied ? 'Copied' : `Copy rewritten post ${index + 1}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                copyRewrite(rewrite);
                              }}
                            >
                              {isCopied ? <Check size={16} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                            </button>
                            <button
                              type="button"
                              className="cg-row-action"
                              title="Edit rewrite"
                              aria-label={`Edit rewritten post ${index + 1}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                startEdit(rewrite);
                              }}
                            >
                              <Pencil size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="cg-row-action"
                              title="Download rewrite (.txt)"
                              aria-label={`Download rewritten post ${index + 1}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                downloadRewrite(rewrite, index);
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
      </div>
    </section>
  );
}
