import { AlertTriangle, Clock3, History, RefreshCw } from 'lucide-react';
import Button from '../common/Button.jsx';
import { Spinner } from '../common/Loader.jsx';
import formatDate from './formatDate.js';

export default function ImageGallery({ generator }) {
  const {
    history,
    historyStatus,
    historyError,
    isHistoryLoading,
    fetchHistory,
    selectHistoryImage,
  } = generator;

  return (
    <section className="pg-card ig-card" aria-labelledby="ig-history-title">
      <span className="ig-card-tab">
        <History size={16} aria-hidden="true" />{' '}
        <span id="ig-history-title">Generation History</span>
      </span>

      <div className="ig-history-body">
        {isHistoryLoading && history.length === 0 && (
          <div className="ig-history-state" role="status" aria-live="polite">
            <span className="pg-loading-pulse">
              <Spinner size={26} className="text-[#075BFA]" />
            </span>
            <p className="pg-font-head mt-4 text-[15px] font-bold text-[#07194F]">
              Loading your image history…
            </p>
          </div>
        )}

        {historyStatus === 'error' && (
          <div className="ig-history-state" role="alert">
            <span className="pg-error-icon">
              <AlertTriangle size={26} />
            </span>
            <h3 className="pg-font-head mt-4 text-[16px] font-bold text-[#07194F]">
              Could not load your history
            </h3>
            <p className="mt-1.5 max-w-[460px] text-[13.5px] leading-relaxed text-[#5B6B8C]">
              {historyError?.message}
            </p>
            <Button
              variant="outline"
              className="pg-action-btn mt-5"
              onClick={() => fetchHistory()}
            >
              <RefreshCw size={15} aria-hidden="true" /> Try Again
            </Button>
          </div>
        )}

        {historyStatus !== 'loading' && historyStatus !== 'error' && history.length === 0 && (
          <div className="ig-history-state" role="status">
            <span className="ig-history-empty-icon" aria-hidden="true">
              <History size={26} />
            </span>
            <h3 className="pg-font-head mt-4 text-[16px] font-bold text-[#07194F]">
              No images generated yet
            </h3>
            <p className="mt-1.5 max-w-[440px] text-[13.5px] leading-relaxed text-[#5B6B8C]">
              Images you generate will be saved here automatically, newest first, so
              you can come back to them any time.
            </p>
          </div>
        )}

        {history.length > 0 && (
          <ul className="ig-history-grid">
            {history.map((item) => {
              const date = formatDate(item.createdAt);
              const dims =
                item.width && item.height ? `${item.width} × ${item.height}` : null;
              return (
                <li key={item.id || item.imageUrl}>
                  <button
                    type="button"
                    className="ig-history-item"
                    onClick={() => selectHistoryImage(item)}
                    aria-label={`View generated image: ${item.originalPrompt}`}
                  >
                    <img
                      className="ig-history-img"
                      src={item.imageUrl}
                      alt={item.originalPrompt}
                      loading="lazy"
                    />
                    <span className="ig-history-meta">
                      <span className="ig-history-prompt">“{item.originalPrompt}”</span>
                      <span className="ig-history-sub">
                        {date && (
                          <span>
                            <Clock3 size={12} aria-hidden="true" /> {date}
                          </span>
                        )}
                        {dims && <span>{dims}</span>}
                        {item.format && <span>{item.format.toUpperCase()}</span>}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
