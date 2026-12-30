import { CAPTION_TONES } from './captionOptions.js';

export default function ToneSelector({ value, onChange }) {
  return (
    <div>
      <span className="cg-field-label" id="cg-tone-label">4. Caption Tone</span>
      <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-labelledby="cg-tone-label">
        {CAPTION_TONES.map((tone) => {
          const selected = tone.value === value;
          return (
            <button
              key={tone.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(tone.value)}
              className={`cg-tone-chip ${selected ? 'is-selected' : ''}`}
            >
              <span className="cg-tone-emoji" aria-hidden="true">{tone.emoji}</span>
              {tone.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
