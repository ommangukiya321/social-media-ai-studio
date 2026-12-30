import { useCallback } from 'react';
import { Bookmark, BookmarkCheck, Check, Download, Eye, Link2, PenLine } from 'lucide-react';

async function downloadImage(url, platform, imageSize) {
  const ext = (url.split('?')[0].match(/\.([a-z0-9]{3,4})$/i)?.[1] || 'png').toLowerCase();
  const filename = `create-ai-image-${platform}-${imageSize.replace(':', 'x')}.${ext}`;
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error('fetch failed');
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export default function ImageActions({
  image,
  isSaved,
  copied,
  onPreview,
  onEditPrompt,
  onToggleSave,
  onCopyUrl,
}) {
  const hasImage = Boolean(image);

  const handleDownload = useCallback(() => {
    if (image) downloadImage(image.url, image.platform, image.imageSize);
  }, [image]);

  const btn = (extra = '') => `ig-action-btn ${extra}`;

  return (
    <div className="ig-actions" aria-label="Image actions">
      <button type="button" className={btn()} onClick={onPreview} disabled={!hasImage}>
        <Eye size={18} aria-hidden="true" /> Image Preview
      </button>
      <button type="button" className={btn()} onClick={handleDownload} disabled={!hasImage}>
        <Download size={18} aria-hidden="true" /> Download Image
      </button>
      <button type="button" className={btn()} onClick={onEditPrompt}>
        <PenLine size={17} aria-hidden="true" /> Edit Prompt
      </button>
      <button
        type="button"
        className={btn(isSaved ? 'is-saved' : '')}
        onClick={onToggleSave}
        disabled={!hasImage}
        aria-pressed={isSaved}
      >
        {isSaved ? <BookmarkCheck size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
        {isSaved ? 'Saved' : 'Save Image'}
      </button>
      <button type="button" className={btn(copied ? 'is-copied' : '')} onClick={() => image && onCopyUrl(image.url)} disabled={!hasImage}>
        {copied ? <Check size={17} aria-hidden="true" /> : <Link2 size={17} aria-hidden="true" />}
        {copied ? 'URL Copied!' : 'Copy Image URL'}
      </button>
    </div>
  );
}
