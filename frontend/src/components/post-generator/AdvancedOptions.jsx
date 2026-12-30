import { ChevronDown, Star } from 'lucide-react';
import { CALL_TO_ACTIONS, LANGUAGES } from './platforms.js';

export default function AdvancedOptions({ open, onToggle, advanced, onFieldChange }) {
  return (
    <div>
      <span className="pg-label" id="advanced-label">Advanced Options</span>
      <button
        type="button"
        className={`pg-select-btn ${open ? 'is-open' : ''}`}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="advanced-options-panel"
      >
        <Star size={18} className="shrink-0 fill-[#FFB800] text-[#FFB800]" aria-hidden="true" />
        <span className="flex-1 text-left">Advanced Options</span>
        <ChevronDown
          size={17}
          className={`shrink-0 text-[#075BFA] transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      <div id="advanced-options-panel" className={`pg-advanced-panel ${open ? 'is-open' : ''}`} inert={!open}>
        <div className="overflow-hidden">
          <div className="grid gap-4 pt-4 sm:grid-cols-2">
            <div>
              <label className="pg-label-sm" htmlFor="adv-audience">Target Audience</label>
              <input
                id="adv-audience"
                type="text"
                className="pg-input"
                placeholder="e.g. Students, small business owners"
                value={advanced.audience}
                onChange={(e) => onFieldChange('audience', e.target.value)}
              />
            </div>
            <div>
              <label className="pg-label-sm" htmlFor="adv-keywords">Keywords / Tags</label>
              <input
                id="adv-keywords"
                type="text"
                className="pg-input"
                placeholder="e.g. AI tools, social media growth"
                value={advanced.keywords}
                onChange={(e) => onFieldChange('keywords', e.target.value)}
              />
            </div>
            <div>
              <label className="pg-label-sm" htmlFor="adv-cta">Call to Action</label>
              <select
                id="adv-cta"
                className="pg-input pg-select-native"
                value={advanced.callToAction}
                onChange={(e) => onFieldChange('callToAction', e.target.value)}
              >
                {CALL_TO_ACTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="pg-label-sm" htmlFor="adv-language">Language</label>
              <select
                id="adv-language"
                className="pg-input pg-select-native"
                value={advanced.language}
                onChange={(e) => onFieldChange('language', e.target.value)}
              >
                {LANGUAGES.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
