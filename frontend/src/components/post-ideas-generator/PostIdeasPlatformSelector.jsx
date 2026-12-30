import { Check } from 'lucide-react';
import { HASHTAG_PLATFORMS } from '../hashtag-generator/hashtagOptions.js';

export default function PostIdeasPlatformSelector({ value, onChange }) {
  return (
    <div>
      <span className="cg-field-label" id="pi-platform-label">
        2. Platform Selection <span className="text-[#F43F5E]" aria-hidden="true">*</span>
      </span>
      <div className="grid grid-cols-5 gap-2 sm:gap-3" role="radiogroup" aria-labelledby="pi-platform-label">
        {HASHTAG_PLATFORMS.map((platform) => {
          const selected = platform.id === value;
          const { Icon } = platform;
          return (
            <button
              key={platform.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(platform.id)}
              className={`pg-platform-tile ${selected ? 'is-selected' : ''}`}
            >
              {selected && (
                <span className="pg-platform-check" aria-hidden="true">
                  <Check size={13} strokeWidth={3.2} />
                </span>
              )}
              <span
                className="grid h-[38px] w-[38px] place-items-center rounded-[11px] text-white shadow-[0_8px_16px_-6px_rgba(6,27,104,0.45)]"
                style={{ background: platform.tileBg }}
              >
                <Icon size={platform.id === 'x' ? 17 : 20} />
              </span>
              <span className="pg-font-head text-[10px] font-semibold text-[#24365E] sm:text-[13.5px]">
                {platform.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
