import {
  ArrowRight,
  ChevronDown,
  Globe,
  LayoutGrid,
  List,
  Play,
  Search,
  Star,
  Users,
  WandSparkles,
} from 'lucide-react';
import Button from '../common/Button.jsx';
import GenerationProgress from '../common/GenerationProgress.jsx';
import PostIdeasPlatformSelector from './PostIdeasPlatformSelector.jsx';
import {
  CONTENT_CATEGORIES,
  CONTENT_FORMATS,
  IDEA_COUNTS,
  IDEA_STYLES,
  LANGUAGES,
  TARGET_AUDIENCES,
} from './postIdeasOptions.js';

function Required() {
  return (
    <span className="text-[#F43F5E]" aria-hidden="true">
      *
    </span>
  );
}

function SelectField({ id, label, icon: Icon, iconClass = 'text-[#075BFA]', value, onChange, options }) {
  return (
    <div>
      <label className="cg-field-label" htmlFor={id}>
        {label} <Required />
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

export default function PostIdeasGeneratorForm({ generator }) {
  const {
    topic,
    setTopic,
    platform,
    setPlatform,
    category,
    setCategory,
    audience,
    setAudience,
    format,
    setFormat,
    language,
    setLanguage,
    count,
    setCount,
    style,
    setStyle,
    topicError,
    topicInputRef,
    generate,
    isLoading,
  } = generator;

  return (
    <section id="pi-input-card" className="pg-card cg-card" aria-labelledby="pi-input-title">
      <span className="cg-card-tab">
        <span className="cg-card-tab-icon" aria-hidden="true"><WandSparkles size={16} /></span>
        <span id="pi-input-title">Input Form</span>
      </span>

      <div className="cg-form-body">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isLoading) generate();
          }}
          noValidate
        >
          {}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,2fr)]">
            <div>
              <label className="cg-field-label" htmlFor="pi-topic-input">
                1. Topic / Niche <Required />
              </label>
              <div className="pg-select-wrap">
                <Search size={19} className="pg-select-icon text-[#075BFA]" aria-hidden="true" />
                <input
                  ref={topicInputRef}
                  id="pi-topic-input"
                  type="text"
                  className={`pg-input pg-select-with-icon ${topicError ? 'is-invalid' : ''}`}
                  placeholder="e.g. Technology, Fitness..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  aria-invalid={Boolean(topicError)}
                  aria-describedby={topicError ? 'pi-topic-error' : undefined}
                  autoComplete="off"
                />
              </div>
              {topicError && (
                <p id="pi-topic-error" className="mt-1.5 text-[13px] font-medium text-[#E11D48]" role="alert">
                  {topicError}
                </p>
              )}
            </div>

            <PostIdeasPlatformSelector value={platform} onChange={setPlatform} />
          </div>

          {}
          <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <SelectField
              id="pi-category-select"
              label="3. Content Category"
              icon={LayoutGrid}
              value={category}
              onChange={setCategory}
              options={CONTENT_CATEGORIES}
            />
            <SelectField
              id="pi-audience-select"
              label="4. Target Audience"
              icon={Users}
              value={audience}
              onChange={setAudience}
              options={TARGET_AUDIENCES}
            />
            <SelectField
              id="pi-format-select"
              label="5. Content Format"
              icon={Play}
              iconClass="fill-[#075BFA] text-[#075BFA]"
              value={format}
              onChange={setFormat}
              options={CONTENT_FORMATS}
            />
            <SelectField
              id="pi-language-select"
              label="6. Language"
              icon={Globe}
              value={language}
              onChange={setLanguage}
              options={LANGUAGES}
            />
          </div>

          {}
          <div className="mt-6 grid items-end gap-6 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
            <div>
              <label className="cg-field-label" htmlFor="pi-count-select">
                7. Number of Ideas <Required />
              </label>
              <div className="pg-select-wrap">
                <List size={19} className="pg-select-icon text-[#075BFA]" aria-hidden="true" />
                <select
                  id="pi-count-select"
                  className="pg-input pg-select-native pg-select-with-icon"
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                >
                  {IDEA_COUNTS.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <ChevronDown size={16} className="pg-select-chevron" aria-hidden="true" />
              </div>
            </div>
            <SelectField
              id="pi-style-select"
              label="8. Idea Style"
              icon={Star}
              iconClass="fill-[#FFB800] text-[#FFB800]"
              value={style}
              onChange={setStyle}
              options={IDEA_STYLES}
            />
            <div className="cg-generate-wrap sm:col-span-2 xl:col-span-1 xl:justify-end">
              <span className="cg-generate-glow" aria-hidden="true" />
              <Button type="submit" loading={isLoading} className="pg-generate-btn cg-generate-btn">
                <WandSparkles size={18} aria-hidden="true" />
                {isLoading ? 'Generating…' : 'Generate Ideas'}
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
