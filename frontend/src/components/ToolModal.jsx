import { useCallback, useEffect, useRef, useState } from 'react';
import useCopyToClipboard from '../hooks/useCopyToClipboard.js';
import { ArrowRight, Sparkle } from './icons';

export default function ToolModal({ feature, autoRun, onClose }) {
  const [topic, setTopic] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const variantRef = useRef(0);
  const timer = useRef(null);
  const hasAutoRunRef = useRef(false);
  const { copied, copy } = useCopyToClipboard();

  const generate = useCallback(
    (text) => {
      const value = (text ?? topic).trim() || 'your amazing idea';
      setLoading(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const index = variantRef.current;
        setOutput(feature.samples[index % feature.samples.length](value));
        variantRef.current = index + 1;
        setLoading(false);
      }, 750);
    },
    [feature, topic]
  );

  useEffect(() => {
    if (!autoRun || !feature || hasAutoRunRef.current) return undefined;
    hasAutoRunRef.current = true;
    const t = setTimeout(() => {
      generate('A new AI-powered social media toolkit for creators');
    }, 350);
    return () => clearTimeout(t);
  }, [autoRun, feature, generate]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      clearTimeout(timer.current);
    };
  }, [onClose]);

  if (!feature) return null;

  const copyOutput = () => copy(output);

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div className="modal-card" role="dialog" aria-modal="true" aria-label={`${feature.title} demo`} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close demo">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
        </button>

        <div className="modal-head">
          <span className="modal-icon"><feature.Icon size={56} /></span>
          <div>
            <h3>{feature.title}</h3>
            <p>{feature.desc}</p>
          </div>
        </div>

        <label className="modal-label" htmlFor="tool-topic">{feature.promptLabel}</label>
        <textarea
          id="tool-topic"
          className="modal-input"
          rows="2"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={feature.placeholder}
        />

        <button type="button" className="btn btn-primary modal-generate" onClick={() => generate()} disabled={loading}>
          {loading ? 'Creating magic…' : 'Generate with AI'}
          {!loading && <ArrowRight size={15} />}
          {loading && <span className="spinner" aria-hidden="true" />}
        </button>

        <div className={`modal-output ${output || loading ? 'has-content' : ''}`} aria-live="polite">
          {loading ? (
            <div className="output-placeholder">
              <Sparkle size={18} color="#2684FF" className="spin-slow" />
              <span>Writing something amazing for you…</span>
            </div>
          ) : output ? (
            <>
              <p className="output-text">{output}</p>
              <button type="button" className="copy-btn" onClick={copyOutput}>
                {copied ? '✓ Copied!' : 'Copy result'}
              </button>
            </>
          ) : (
            <div className="output-placeholder">
              <Sparkle size={18} color="#4D8FFF" />
              <span>Your generated content will appear here. Press “Generate with AI” to try the demo.</span>
            </div>
          )}
        </div>

        <p className="modal-note">Interactive demo preview — connect your AI provider later to generate live content.</p>
      </div>
    </div>
  );
}
