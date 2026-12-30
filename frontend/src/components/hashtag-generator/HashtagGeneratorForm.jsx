import { ArrowRight, ChevronDown, Gauge, Globe, Hash, LayoutGrid, PenLine, Tag } from 'lucide-react';
import Button from '../common/Button.jsx';
import GenerationProgress from '../common/GenerationProgress.jsx';
import { Sparkle } from '../icons.jsx';
import HashtagPlatformSelector from './HashtagPlatformSelector.jsx';
import {
  CATEGORIES,
  DIFFICULTIES,
  HASHTAG_COUNTS,
  HASHTAG_TYPES,
  LANGUAGES,
} from './hashtagOptions.js';

function Required() {
  return (
    <span className="text-[#F43F5E]" aria-hidden="true">
      *
    </span>
  );
}

function SelectField({ id, label, icon: Icon, value, onChange, options }) {
  return (
    <div>
      <label className="pg-label" htmlFor={id}>
        {label} <Required />
      </label>
      <div className="pg-select-wrap">
        <Icon size={18} className="pg-select-icon text-[#075BFA]" aria-hidden="true" />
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

export default function HashtagGeneratorForm({ generator }) {
  const {
    topic,
    setTopic,
    postContent,
    setPostContent,
    platform,
    setPlatform,
    category,
    setCategory,
    hashtagType,
    setHashtagType,
    language,
    setLanguage,
    count,
    setCount,
    difficulty,
    setDifficulty,
    topicError,
    topicInputRef,
    generate,
    isLoading,
  } = generator;

  return (
    <section id="hg-input-card" className="pg-card" aria-labelledby="hashtag-input-title">
      <div className="flex items-center gap-4 pb-5">
        <span className="pg-card-icon">
          <PenLine size={21} />
        </span>
        <h2 id="hashtag-input-title" className="pg-font-head text-[21px] font-bold text-[#07194F]">
          Your Input
        </h2>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!isLoading) generate();
        }}
        noValidate
      >
        {}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div>
            <label className="pg-label" htmlFor="hashtag-topic-input">
              1. Topic / Keyword <Required />
            </label>
            <div className="relative">
              <input
                ref={topicInputRef}
                id="hashtag-topic-input"
                type="text"
                className={`pg-input pg-topic-input ${topicError ? 'is-invalid' : ''}`}
                placeholder="e.g. Digital Marketing"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                aria-invalid={Boolean(topicError)}
                aria-describedby={topicError ? 'hashtag-topic-error' : undefined}
                autoComplete="off"
              />
              <Sparkle size={19} color="#075BFA" className="pg-input-sparkle" />
            </div>
            {topicError && (
              <p id="hashtag-topic-error" className="mt-1.5 text-[13px] font-medium text-[#E11D48]" role="alert">
                {topicError}
              </p>
            )}
          </div>

          <div>
            <label className="pg-label" htmlFor="hashtag-content-input">
              2. Post Content <span className="font-medium text-[#5B6B8C]">(Optional)</span>
            </label>
            <input
              id="hashtag-content-input"
              type="text"
              className="pg-input"
              placeholder="Paste your post content here..."
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        {}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <HashtagPlatformSelector value={platform} onChange={setPlatform} />
          <SelectField
            id="hashtag-category-select"
            label="4. Category / Niche"
            icon={LayoutGrid}
            value={category}
            onChange={setCategory}
            options={CATEGORIES}
          />
        </div>

        {}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <SelectField
            id="hashtag-type-select"
            label="5. Hashtag Type"
            icon={Tag}
            value={hashtagType}
            onChange={setHashtagType}
            options={HASHTAG_TYPES}
          />
          <SelectField
            id="hashtag-language-select"
            label="6. Language"
            icon={Globe}
            value={language}
            onChange={setLanguage}
            options={LANGUAGES}
          />
          <div>
            <label className="pg-label" htmlFor="hashtag-count-select">
              7. Number of Hashtags<Required />
            </label>
            <div className="pg-select-wrap">
              <Hash size={18} className="pg-select-icon text-[#075BFA]" aria-hidden="true" />
              <select
                id="hashtag-count-select"
                className="pg-input pg-select-native pg-select-with-icon"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
              >
                {HASHTAG_COUNTS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} className="pg-select-chevron" aria-hidden="true" />
            </div>
          </div>
          <SelectField
            id="hashtag-difficulty-select"
            label="8. Hashtag Difficulty"
            icon={Gauge}
            value={difficulty}
            onChange={setDifficulty}
            options={DIFFICULTIES}
          />
        </div>

        <div className="mt-7 flex justify-end">
          <Button type="submit" loading={isLoading} className="pg-generate-btn">
            <Hash size={18} aria-hidden="true" />
            {isLoading ? 'Generating…' : 'Generate Hashtags'}
            {!isLoading && <ArrowRight size={16} aria-hidden="true" />}
          </Button>
          <GenerationProgress active={isLoading} stageLabel={generator.generationStage} />
        </div>
      </form>
    </section>
  );
}
