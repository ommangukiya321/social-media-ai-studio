import { Bookmark, Check, Copy, Download, RefreshCw, Trash2 } from 'lucide-react';
import Button from '../common/Button.jsx';
import useCopyToClipboard from '../../hooks/useCopyToClipboard.js';

export default function HashtagActions({ generator }) {
  const {
    copyText,
    regenerate,
    removeHashtags,
    toggleSelectAll,
    toggleSaveHashtags,
    downloadHashtags,
    isSaved,
    isLoading,
    hasResults,
  } = generator;
  const { copied, copy } = useCopyToClipboard();
  const disabled = isLoading || !hasResults;

  return (
    <div className="hg-actions flex flex-wrap items-center gap-3 pt-5">
      <Button
        variant="outline"
        className={`hg-action-btn ${copied ? 'is-copied' : ''}`}
        onClick={() => copy(copyText)}
        disabled={disabled}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {copied ? 'Copied!' : 'Copy All Hashtags'}
      </Button>
      <Button variant="outline" className="hg-action-btn" onClick={regenerate} loading={isLoading} disabled={!hasResults}>
        <RefreshCw size={16} aria-hidden="true" /> Regenerate Hashtags
      </Button>
      <Button variant="outline" className="hg-action-btn" onClick={removeHashtags} disabled={disabled}>
        <Trash2 size={16} aria-hidden="true" /> Remove Hashtags
      </Button>
      <Button variant="outline" className="hg-action-btn" onClick={toggleSelectAll} disabled={disabled}>
        <Check size={16} aria-hidden="true" /> Select / Deselect
      </Button>
      <Button
        variant="outline"
        className={`hg-action-btn ${isSaved ? 'is-saved' : ''}`}
        onClick={toggleSaveHashtags}
        disabled={disabled}
        aria-pressed={isSaved}
      >
        {isSaved ? <Check size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
        {isSaved ? 'Saved' : 'Save Hashtags'}
      </Button>
      <Button variant="outline" className="hg-action-btn" onClick={downloadHashtags} disabled={disabled}>
        <Download size={16} aria-hidden="true" /> Download (TXT)
      </Button>
    </div>
  );
}
