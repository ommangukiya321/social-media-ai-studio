import { useCallback, useState } from 'react';
import { Check, Download, RefreshCw, Share2 } from 'lucide-react';
import Button from '../common/Button.jsx';

export default function PostActions({ text, platform, onRegenerate, isLoading, onCopyFallback }) {
  const [shared, setShared] = useState(false);

  const download = useCallback(() => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `create-ai-post-${platform}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [text, platform]);

  const share = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Create AI Post', text });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    const ok = await onCopyFallback(text);
    if (ok) {
      setShared(true);
      setTimeout(() => setShared(false), 2200);
    }
  }, [text, onCopyFallback]);

  return (
    <div className="pg-actions-bar flex flex-wrap items-center gap-3 py-4">
      <Button variant="outline" className="pg-action-btn flex-1 sm:flex-none" onClick={onRegenerate} loading={isLoading}>
        <RefreshCw size={16} aria-hidden="true" /> Regenerate
      </Button>
      <Button variant="outline" className="pg-action-btn flex-1 sm:flex-none" onClick={download}>
        <Download size={16} aria-hidden="true" /> Download
      </Button>
      <Button variant="outline" className="pg-action-btn flex-1 sm:flex-none" onClick={share}>
        {shared ? <Check size={16} aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />}
        {shared ? 'Copied!' : 'Share'}
      </Button>
    </div>
  );
}
