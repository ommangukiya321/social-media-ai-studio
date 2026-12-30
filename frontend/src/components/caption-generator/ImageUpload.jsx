import { CloudUpload, X } from 'lucide-react';

export default function ImageUpload({ upload }) {
  const {
    image,
    error,
    isDragging,
    inputRef,
    openPicker,
    handleInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    clearImage,
  } = upload;

  return (
    <div>
      <span className="cg-field-label" id="upload-label">1. Upload Image</span>
      <div
        role="button"
        tabIndex={0}
        aria-labelledby="upload-label"
        aria-describedby={error ? 'upload-error' : undefined}
        className={`cg-dropzone ${isDragging ? 'is-dragging' : ''} ${image ? 'has-image' : ''}`}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleInputChange}
          onClick={(e) => e.stopPropagation()}
          aria-label="Upload image"
          tabIndex={-1}
        />
        {image ? (
          <>
            <img src={image.url} alt={image.name || 'Uploaded preview'} className="cg-dropzone-img" />
            <button
              type="button"
              className="cg-dropzone-remove"
              aria-label="Remove image"
              title="Remove image"
              onClick={(e) => {
                e.stopPropagation();
                clearImage();
              }}
            >
              <X size={15} strokeWidth={3} aria-hidden="true" />
            </button>
            <span className="cg-dropzone-hint">Click to replace</span>
          </>
        ) : (
          <>
            <CloudUpload
              size={44}
              className="cg-dropzone-icon fill-[#DCE8FF] text-[#2684FF]"
              aria-hidden="true"
            />
            <span className="cg-dropzone-title">Drag &amp; Drop or Click to Upload</span>
            <span className="cg-dropzone-sub">Supports JPG, PNG, WEBP</span>
          </>
        )}
      </div>
      {error && (
        <p id="upload-error" className="mt-1.5 text-[13px] font-medium text-[#E11D48]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
