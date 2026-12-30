import { Check, Copy, Eye, Hash, WandSparkles } from 'lucide-react';
import { Sparkle } from '../icons.jsx';
import { Spinner } from '../common/Loader.jsx';
import useCopyToClipboard from '../../hooks/useCopyToClipboard.js';
import HashtagActions from './HashtagActions.jsx';

const STEPS = ['Enter your topic', 'Pick platform & category', 'Generate hashtags'];

function HashtagChip({ tag, selected, onToggle }) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <div className={`hg-chip ${selected ? 'is-selected' : ''}`}>
      <button
        type="button"
        className="hg-chip-main"
        onClick={onToggle}
        aria-pressed={selected}
        aria-label={`${selected ? 'Deselect' : 'Select'} hashtag #${tag}`}
        title={selected ? 'Click to deselect' : 'Click to select'}
      >
        <Hash size={17} className="hg-chip-hash" aria-hidden="true" />
        <span className="hg-chip-text">#{tag}</span>
        {selected && <Check size={15} className="hg-chip-check" aria-hidden="true" />}
      </button>
      <button
        type="button"
        className={`hg-chip-copy ${copied ? 'is-copied' : ''}`}
        onClick={() => copy(`#${tag}`)}
        aria-label={`Copy hashtag #${tag}`}
        title={copied ? 'Copied!' : `Copy #${tag}`}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center px-5 py-10" role="status" aria-live="polite">
      <span className="pg-loading-pulse">
        <Spinner size={30} className="text-[#075BFA]" />
      </span>
      <h3 className="pg-font-head mt-5 text-[17px] font-bold text-[#07194F]">Generating your hashtags…</h3>
      <p className="mt-1.5 text-[13.5px] text-[#5B6B8C]">Finding trending and relevant tags for your topic.</p>
      <div className="mt-7 grid w-full max-w-[760px] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="pg-skeleton hg-skeleton-chip" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center sm:py-12">
      <div className="pg-empty-visual" aria-hidden="true">
        <Sparkle size={18} color="#2684FF" className="pg-empty-sparkle e1" />
        <Sparkle size={12} color="#FFB800" className="pg-empty-sparkle e2" />
        <Sparkle size={14} color="#4D8FFF" className="pg-empty-sparkle e3" />
        <span className="pg-empty-badge-icon">
          <Hash size={34} color="#fff" />
        </span>
        <span className="pg-empty-wand">
          <WandSparkles size={22} color="#fff" />
        </span>
      </div>
      <h3 className="pg-font-head mt-6 text-[19px] font-bold text-[#07194F]">Your hashtags will appear here</h3>
      <p className="mt-2 max-w-[420px] text-[14px] leading-relaxed text-[#5B6B8C]">
        Enter a topic above, choose your platform and category — then press{' '}
        <strong className="font-semibold text-[#24365E]">Generate Hashtags</strong> and your trending
        tags will be listed right here.
      </p>
      <ol className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {STEPS.map((step, i) => (
          <li key={step} className="pg-empty-chip">
            <span className="pg-empty-chip-num">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function HashtagResults({ generator }) {
  const { status, results, selectedTags, toggleTag, hasResults } = generator;

  return (
    <section id="hashtag-results" className="pg-card hg-results" aria-labelledby="hashtag-results-title">
      <div className="flex flex-wrap items-center gap-4 pb-5">
        <span className="pg-card-icon pg-card-icon-eye">
          <Eye size={21} />
        </span>
        <h2 id="hashtag-results-title" className="pg-font-head text-[21px] font-bold text-[#07194F]">
          Your Hashtag Results
        </h2>
        {results.length > 0 && (
          <span className="hg-count-badge ml-auto">
            {results.length} Hashtags Found
          </span>
        )}
      </div>

      {status === 'loading' && <LoadingState />}
      {status === 'idle' && <EmptyState />}

      {hasResults && (
        <>
          <ul className="hg-chip-grid" aria-label="Generated hashtags">
            {results.map((tag) => (
              <li key={tag}>
                <HashtagChip tag={tag} selected={selectedTags.includes(tag)} onToggle={() => toggleTag(tag)} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12.5px] font-medium text-[#93A7D9]">
            Click a hashtag to select / deselect it. Copy All, Save and Download use your selection.
          </p>
          <HashtagActions generator={generator} />
        </>
      )}
    </section>
  );
}
