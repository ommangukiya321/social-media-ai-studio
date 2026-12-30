import { useState } from 'react';
import {
  AlignLeft,
  ArrowRight,
  ChevronDown,
  Globe,
  Palette,
  Settings,
  Smile,
  WandSparkles,
} from 'lucide-react';
import Button from '../common/Button.jsx';
import GenerationProgress from '../common/GenerationProgress.jsx';
import { CALL_TO_ACTIONS, LANGUAGES } from '../post-generator/platforms.js';
import { CAPTION_LENGTHS, CAPTION_STYLES, EMOJI_OPTIONS } from './captionOptions.js';
import CaptionPlatformSelector from './CaptionPlatformSelector.jsx';
import ImageUpload from './ImageUpload.jsx';
import ToneSelector from './ToneSelector.jsx';

function SelectField({ id, label, icon: Icon, iconClass = '', value, onChange, options }) {
  return (
    <div>
      <label className="cg-field-label" htmlFor={id}>{label}</label>
      <div className="pg-select-wrap">
        <Icon size={19} className={`pg-select-icon ${iconClass}`} aria-hidden="true" />
        <select
          id={id}
          className="pg-input pg-select-native pg-select-with-icon"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={16} className="pg-select-chevron" aria-hidden="true" />
      </div>
    </div>
  );
}

function AdvancedPanel({ open, advanced, onFieldChange }) {
  return (
    <div id="cg-advanced-panel" className={`pg-advanced-panel ${open ? 'is-open' : ''}`} inert={!open}>
      <div className="overflow-hidden">
        <div className="cg-advanced-grid">
          <div>
            <label className="pg-label-sm" htmlFor="cg-adv-keywords">Keywords / Tags</label>
            <input
              id="cg-adv-keywords"
              type="text"
              className="pg-input"
              placeholder="e.g. sunset, beach, friends"
              value={advanced.keywords}
              onChange={(e) => onFieldChange('keywords', e.target.value)}
            />
          </div>
          <div>
            <label className="pg-label-sm" htmlFor="cg-adv-audience">Target Audience</label>
            <input
              id="cg-adv-audience"
              type="text"
              className="pg-input"
              placeholder="e.g. Travel lovers, young creators"
              value={advanced.audience}
              onChange={(e) => onFieldChange('audience', e.target.value)}
            />
          </div>
          <div>
            <label className="pg-label-sm" htmlFor="cg-adv-cta">Call to Action</label>
            <select
              id="cg-adv-cta"
              className="pg-input pg-select-native"
              value={advanced.callToAction}
              onChange={(e) => onFieldChange('callToAction', e.target.value)}
            >
              {CALL_TO_ACTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <label className="cg-advanced-toggle" htmlFor="cg-adv-hashtags">
            <input
              id="cg-adv-hashtags"
              type="checkbox"
              checked={advanced.includeHashtags}
              onChange={(e) => onFieldChange('includeHashtags', e.target.checked)}
            />
            <span>Include hashtags in captions</span>
          </label>
        </div>
      </div>
    </div>
  );
}

export default function CaptionGeneratorForm({ generator }) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const {
    description,
    setDescription,
    platform,
    setPlatform,
    tone,
    setTone,
    language,
    setLanguage,
    length,
    setLength,
    emoji,
    setEmoji,
    style,
    setStyle,
    advanced,
    setAdvancedField,
    generate,
    isLoading,
  } = generator;

  return (
    <section id="cg-input-card" className="pg-card cg-card" aria-labelledby="cg-input-title">
      <span className="cg-card-tab">
        <span className="cg-card-tab-icon" aria-hidden="true"><WandSparkles size={16} /></span>
        <span id="cg-input-title">Input Form</span>
      </span>

      <div className="cg-form-body">
        <div className="flex justify-end pb-4">
          <button
            type="button"
            className={`cg-advanced-btn ${advancedOpen ? 'is-open' : ''}`}
            onClick={() => setAdvancedOpen((v) => !v)}
            aria-expanded={advancedOpen}
            aria-controls="cg-advanced-panel"
          >
            <Settings size={15} aria-hidden="true" /> Advanced Options
            <ChevronDown
              size={15}
              className={`transition-transform duration-300 ${advancedOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <AdvancedPanel open={advancedOpen} advanced={advanced} onFieldChange={setAdvancedField} />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isLoading) generate();
          }}
          noValidate
        >
          {}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <ImageUpload upload={generator} />

            <div>
              <label className="cg-field-label" htmlFor="cg-description">
                2. Image Description (Optional)
              </label>
              <textarea
                id="cg-description"
                className="pg-input cg-desc-input"
                rows={4}
                placeholder={'e.g. A beautiful sunset\non the beach…'}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <CaptionPlatformSelector value={platform} onChange={setPlatform} />
            <ToneSelector value={tone} onChange={setTone} />
          </div>

          {}
          <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <SelectField
              id="cg-language"
              label="5. Language"
              icon={Globe}
              iconClass="text-[#075BFA]"
              value={language}
              onChange={setLanguage}
              options={LANGUAGES}
            />
            <SelectField
              id="cg-length"
              label="6. Caption Length"
              icon={AlignLeft}
              iconClass="text-[#075BFA]"
              value={length}
              onChange={setLength}
              options={CAPTION_LENGTHS}
            />
            <SelectField
              id="cg-emoji"
              label="7. Emoji Control"
              icon={Smile}
              iconClass="fill-[#FFE9B8] text-[#F59E0B]"
              value={emoji}
              onChange={setEmoji}
              options={EMOJI_OPTIONS}
            />
            <SelectField
              id="cg-style"
              label="8. Caption Style"
              icon={Palette}
              iconClass="text-[#075BFA]"
              value={style}
              onChange={setStyle}
              options={CAPTION_STYLES}
            />
          </div>

          {}
          <div className="mt-6 flex justify-end">
            <div className="cg-generate-wrap">
              <span className="cg-generate-glow" aria-hidden="true" />
              <Button type="submit" loading={isLoading} className="pg-generate-btn cg-generate-btn">
                <WandSparkles size={18} aria-hidden="true" />
                {isLoading ? 'Generating…' : 'Generate Captions'}
                {!isLoading && <ArrowRight size={16} aria-hidden="true" />}
              </Button>
              <GenerationProgress active={isLoading} stageLabel={generator.generationStage} />
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
