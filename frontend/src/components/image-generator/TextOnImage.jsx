export default function TextOnImage({ enabled, onToggle, text, onTextChange, error, inputRef }) {
  return (
    <div>
      <span className="pg-label" id="text-on-image-label">
        5. Text on Image <span className="text-[#F43F5E]" aria-hidden="true">*</span>
      </span>
      <div className="pg-select-btn ig-text-toggle" role="radiogroup" aria-labelledby="text-on-image-label">
        <button
          type="button"
          role="radio"
          aria-checked={enabled}
          onClick={() => onToggle(true)}
          className={`ig-text-toggle-btn ${enabled ? 'is-selected' : ''}`}
        >
          Yes
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={!enabled}
          onClick={() => onToggle(false)}
          className={`ig-text-toggle-btn ${!enabled ? 'is-selected' : ''}`}
        >
          No
        </button>
      </div>

      <div className={`pg-advanced-panel ${enabled ? 'is-open' : ''}`} inert={!enabled}>
        <div className="overflow-hidden">
          <div className="pt-3">
            <label className="pg-label-sm" htmlFor="image-text-input">
              Text to display on the image <span className="text-[#F43F5E]" aria-hidden="true">*</span>
            </label>
            <input
              ref={inputRef}
              id="image-text-input"
              type="text"
              className={`pg-input ${error ? 'is-invalid' : ''}`}
              placeholder="e.g. Dream Big"
              value={text}
              onChange={(e) => onTextChange(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'image-text-error' : undefined}
              autoComplete="off"
            />
            {error && (
              <p id="image-text-error" className="mt-1.5 text-[13px] font-medium text-[#E11D48]" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
