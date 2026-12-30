import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Copy, Rocket, RefreshCw, X } from 'lucide-react';
import Button from '../common/Button.jsx';
import { Spinner } from '../common/Loader.jsx';
import useCopyToClipboard from '../../hooks/useCopyToClipboard.js';
import ImageEmptyState from './ImageEmptyState.jsx';
import ImageActions from './ImageActions.jsx';
import { IMAGE_SIZES } from './imageSizes.js';
import { getPlatform } from '../post-generator/platforms.js';
import formatDate from './formatDate.js';

function sizeMeta(imageSize) {
  return IMAGE_SIZES.find((s) => s.value === imageSize) || IMAGE_SIZES[0];
}

function LoadingState({ imageSize }) {
  const meta = sizeMeta(imageSize);
  return (
    <div className="ig-image-frame" style={{ aspectRatio: meta.aspect, maxWidth: meta.maxWidth }} role="status" aria-live="polite">
      <div className="ig-loading-box">
        <span className="pg-loading-pulse"><Spinner size={30} className="text-[#075BFA]" /></span>
        <h3 className="pg-font-head mt-5 text-[17px] font-bold text-[#07194F]">Generating your image…</h3>
        <p className="mt-1.5 px-4 text-[13.5px] text-[#5B6B8C]">Enhancing your prompt, generating the image, and uploading it — this can take a few seconds.</p>
        <div className="ig-loading-bar" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}

function ErrorState({ error, onRetry }) {
  return (
    <div className="ig-empty-state" role="alert">
      <span className="pg-error-icon"><AlertTriangle size={28} /></span>
      <h3 className="pg-font-head mt-5 text-[18px] font-bold text-[#07194F]">
        Could not generate your image
      </h3>
      <p className="mt-2 max-w-[480px] text-[14px] leading-relaxed text-[#5B6B8C]">{error?.message}</p>
      <Button variant="outline" className="pg-action-btn mt-6" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> Try Again
      </Button>
    </div>
  );
}

function PromptResult({ result, copied, onCopy }) {
  const enhancedPrompt = result.enhancedPrompt || result.finalPrompt;
  return (
    <div className="ig-prompt-result" role="status">
      <p className="ig-prompt-result-label">Your prompt</p>
      <p className="ig-prompt-result-original">“{result.originalPrompt}”</p>

      <div className="ig-prompt-result-head">
        <p className="ig-prompt-result-label">Enhanced prompt from the backend</p>
        <button
          type="button"
          className={`ig-prompt-copy-btn ${copied ? 'is-copied' : ''}`}
          onClick={() => onCopy(enhancedPrompt)}
        >
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="ig-prompt-result-final">{enhancedPrompt}</pre>
      <p className="ig-prompt-result-note">
        This enhanced prompt is what was sent to the image model to generate your image.
      </p>
    </div>
  );
}

function PreviewModal({ image, onClose }) {
  const platform = getPlatform(image.platform);
  const dims =
    image.metadata?.width && image.metadata?.height
      ? `${image.metadata.width} × ${image.metadata.height}`
      : null;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="ig-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="ig-modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Generated image preview"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="ig-modal-close" onClick={onClose} aria-label="Close preview">
          <X size={17} aria-hidden="true" />
        </button>
        <img className="ig-modal-img" src={image.url} alt={image.prompt} />
        <div className="ig-modal-meta">
          <p className="ig-modal-prompt">“{image.prompt}”</p>
          <div className="ig-modal-chips">
            <span>{platform.label}</span>
            <span>{image.imageSize}</span>
            {dims && <span>{dims}</span>}
            {formatDate(image.createdAt) && <span>{formatDate(image.createdAt)}</span>}
            {image.textOnImage && image.imageText && <span>Text: “{image.imageText}”</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GeneratedImage({ generator }) {
  const { status, promptResult, image, error, imageSize, generate, toggleSave, isSaved, editPrompt } = generator;
  const [previewOpen, setPreviewOpen] = useState(false);
  const { copied, copy } = useCopyToClipboard();
  const { copied: promptCopied, copy: copyPrompt } = useCopyToClipboard();

  const activeSize = image?.imageSize || imageSize;
  const meta = sizeMeta(activeSize);
  const platform = image ? getPlatform(image.platform) : null;

  return (
    <section id="generated-image" className="pg-card ig-card ig-generated-card" aria-labelledby="ig-generated-title">
      <span className="ig-card-tab">
        <Rocket size={16} aria-hidden="true" /> <span id="ig-generated-title">Your Generated Image</span>
      </span>

      <div className="ig-generated-grid">
        <div className="min-w-0">
          {status === 'loading' && <LoadingState imageSize={imageSize} />}
          {status === 'error' && <ErrorState error={error} onRetry={generate} />}
          {status === 'idle' && (
            <div className="ig-image-frame ig-image-frame-empty">
              <ImageEmptyState />
            </div>
          )}
          {status === 'success' && promptResult && !image && (
            <PromptResult result={promptResult} copied={promptCopied} onCopy={copyPrompt} />
          )}
          {status === 'success' && image && (
            <>
              <p className="ig-success-notice" role="status">
                <Check size={16} aria-hidden="true" /> Image generated successfully
              </p>
              <figure className="ig-image-frame" style={{ aspectRatio: meta.aspect, maxWidth: meta.maxWidth }}>
                <img
                  className="ig-generated-img"
                  src={image.url}
                  alt={image.prompt}
                  loading="lazy"
                />
                {image.textOnImage && image.imageText && (
                  <figcaption className="ig-image-text-overlay">{image.imageText}</figcaption>
                )}
              </figure>
              <div className="ig-image-meta">
                <p className="ig-image-meta-prompt">“{image.prompt}”</p>
                <span className="ig-meta-chip">{platform?.label}</span>
                <span className="ig-meta-chip">{image.imageSize}</span>
                {image.metadata?.width && image.metadata?.height && (
                  <span className="ig-meta-chip">
                    {image.metadata.width} × {image.metadata.height}
                  </span>
                )}
                {formatDate(image.createdAt) && (
                  <span className="ig-meta-chip">{formatDate(image.createdAt)}</span>
                )}
              </div>
            </>
          )}
        </div>

        <ImageActions
          image={status === 'success' ? image : null}
          isSaved={isSaved}
          copied={copied}
          onPreview={() => setPreviewOpen(true)}
          onEditPrompt={editPrompt}
          onToggleSave={toggleSave}
          onCopyUrl={copy}
        />
      </div>

      {previewOpen && status === 'success' && image && (
        <PreviewModal image={image} onClose={() => setPreviewOpen(false)} />
      )}
    </section>
  );
}
