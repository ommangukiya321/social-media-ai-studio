import {
  AlignLeft,
  ArrowRight,
  ChevronDown,
  Globe,
  Layers,
  Palette,
  Smile,
  WandSparkles,
} from 'lucide-react';
import Button from '../common/Button.jsx';
import GenerationProgress from '../common/GenerationProgress.jsx';
import PostRewriterPlatformSelector from './PostRewriterPlatformSelector.jsx';
import {
  EMOJI_CONTROLS,
  LANGUAGES,
  POST_LENGTHS,
  REWRITE_STYLES,
  REWRITE_TONES,
  VARIATION_COUNTS,
} from './postRewriterOptions.js';

function SelectField({ id, label, icon: Icon, iconClass = 'text-[#075BFA]', value, onChange, options }) {
  return (
    <div>
      <label className="cg-field-label" htmlFor={id}>
        {label}
      </label>
      <div className="pg-select-wrap">
        <Icon size={19} className={`pg-select-icon ${iconClass}`} aria-hidden="true" />
        <select
          id={id}
          className="pg-input pg-select-native pg-select-with-icon"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="pg-select-chevron" aria-hidden="true" />
      </div>
    </div>
  );
}

function Required() {
  return (
    <span className="text-[#F43F5E]" aria-hidden="true">
      *
    </span>
  );
}

export default function PostRewriterForm({ generator }) {
  const {
    originalPost,
    setOriginalPost,
    platform,
    setPlatform,
    tone,
    setTone,
    language,
    setLanguage,
    style,
    setStyle,
    length,
    setLength,
    emoji,
    setEmoji,
    variations,
    setVariations,
    charCount,
    maxLength,
    postError,
    postInputRef,
    rewrite,
    isLoading,
  } = generator;

  return (
    <section id="pr-input-card" className="pg-card cg-card" aria-labelledby="pr-input-title">
      <span className="cg-card-tab">
        <span className="cg-card-tab-icon" aria-hidden="true"><WandSparkles size={16} /></span>
        <span id="pr-input-title">Input Form</span>
      </span>

      <div className="cg-form-body">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isLoading) rewrite();
          }}
          noValidate
        >
          {}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
            <div>
              <label className="cg-field-label" htmlFor="pr-original-input">
                1. Original Post <Required />
              </label>
              <div className="pr-textarea-wrap">
                <textarea
                  ref={postInputRef}
                  id="pr-original-input"
                  className={`pg-input pr-post-input ${postError ? 'is-invalid' : ''}`}
                  rows={4}
                  maxLength={maxLength}
                  placeholder="Paste your original post here…"
                  value={originalPost}
                  onChange={(e) => setOriginalPost(e.target.value)}
                  aria-invalid={Boolean(postError)}
                  aria-describedby={postError ? 'pr-post-error' : 'pr-char-count'}
                />
                <span id="pr-char-count" className="pr-char-count" aria-label={`${charCount} of ${maxLength} characters`}>
                  {charCount} / {maxLength}
                </span>
              </div>
              {postError && (
                <p id="pr-post-error" className="mt-1.5 text-[13px] font-medium text-[#E11D48]" role="alert">
                  {postError}
                </p>
              )}
            </div>

            <PostRewriterPlatformSelector value={platform} onChange={setPlatform} />
          </div>

          {}
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <SelectField
              id="pr-tone-select"
              label="3. Rewrite Tone"
              icon={Smile}
              iconClass="fill-[#FFE9B8] text-[#F59E0B]"
              value={tone}
              onChange={setTone}
              options={REWRITE_TONES}
            >
              {REWRITE_TONES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.emoji} {o.label}
                </option>
              ))}
            </SelectField>

            <SelectField
              id="pr-language-select"
              label="4. Language"
              icon={Globe}
              value={language}
              onChange={setLanguage}
              options={LANGUAGES}
            />

            <SelectField
              id="pr-style-select"
              label="5. Rewrite Style"
              icon={Palette}
              value={style}
              onChange={setStyle}
              options={REWRITE_STYLES}
            />
          </div>

          {}
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <SelectField
              id="pr-length-select"
              label="6. Post Length"
              icon={AlignLeft}
              value={length}
              onChange={setLength}
              options={POST_LENGTHS}
            />
            <SelectField
              id="pr-emoji-select"
              label="7. Emoji Control"
              icon={Smile}
              iconClass="fill-[#FFE9B8] text-[#F59E0B]"
              value={emoji}
              onChange={setEmoji}
              options={EMOJI_CONTROLS}
            >
              {EMOJI_CONTROLS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value === 'with' ? '😊 ' : o.value === 'minimal' ? '🙂 ' : '😐 '}{o.label}
                </option>
              ))}
            </SelectField>
            <SelectField
              id="pr-variations-select"
              label="8. Variations"
              icon={Layers}
              value={variations}
              onChange={(v) => setVariations(Number(v))}
              options={VARIATION_COUNTS.map((o) => ({ value: o.value, label: o.label }))}
            />
          </div>

          {}
          <div className="mt-7 flex justify-end">
            <div className="cg-generate-wrap">
              <span className="cg-generate-glow" aria-hidden="true" />
              <Button type="submit" loading={isLoading} className="pg-generate-btn cg-generate-btn">
                <WandSparkles size={18} aria-hidden="true" />
                {isLoading ? 'Rewriting…' : 'Rewrite Post'}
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
