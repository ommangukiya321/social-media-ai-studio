import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, History, RefreshCw } from 'lucide-react';

export default function GenerationHistory({ title, fetchPage, renderItem, emptyText = 'Nothing here yet — generate something above.' }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const abortRef = useRef(null);

  const load = useCallback(
    async (page) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setStatus('loading');
      setErrorMessage('');
      const attempt = () => fetchPage(page, 10, controller.signal);
      try {
        let result;
        try {
          result = await attempt();
        } catch (err) {
          if (err?.status !== 401 || controller.signal.aborted) throw err;
          await new Promise((resolve) => setTimeout(resolve, 800));
          if (controller.signal.aborted) return;
          result = await attempt();
        }
        if (controller.signal.aborted) return;
        setItems(Array.isArray(result?.items) ? result.items : []);
        setPagination(result?.pagination || { page, totalPages: 1, total: 0 });
        setStatus('success');
      } catch (err) {
        if (err?.name === 'AbortError' || err?.code === 'ERR_CANCELED') return;
        setErrorMessage(err?.message || 'Could not load history. Please try again.');
        setStatus('error');
      }
    },
    [fetchPage],
  );

  useEffect(() => {
    load(1);
    return () => abortRef.current?.abort();
  }, [load]);

  const { page, totalPages } = pagination;

  return (
    <section className="pg-card pg-history" aria-labelledby="pg-history-title">
      <div className="pg-history-head">
        <h2 id="pg-history-title" className="pg-history-title">
          <History size={16} aria-hidden="true" /> {title}
        </h2>
        <button
          type="button"
          className="pg-history-refresh"
          onClick={() => load(page)}
          disabled={status === 'loading'}
          aria-label="Refresh history"
        >
          <RefreshCw size={14} aria-hidden="true" className={status === 'loading' ? 'animate-spin' : ''} />
        </button>
      </div>

      {status === 'loading' && items.length === 0 && <p className="pg-history-note">Loading history…</p>}
      {status === 'error' && <p className="pg-history-note pg-history-error">{errorMessage}</p>}
      {status === 'success' && items.length === 0 && <p className="pg-history-note">{emptyText}</p>}

      {items.length > 0 && (
        <>
          <ul className="pg-history-list">
            {items.map((item, index) => (
              <li key={item.id || `${page}-${index}`} className="pg-history-item">
                <p className="pg-history-text">{renderItem(item)}</p>
                {item.createdAt && (
                  <time className="pg-history-date" dateTime={item.createdAt}>
                    {new Date(item.createdAt).toLocaleString()}
                  </time>
                )}
              </li>
            ))}
          </ul>
          <div className="pg-history-nav">
            <button type="button" onClick={() => load(page - 1)} disabled={page <= 1 || status === 'loading'} aria-label="Previous page">
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button type="button" onClick={() => load(page + 1)} disabled={page >= totalPages || status === 'loading'} aria-label="Next page">
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
