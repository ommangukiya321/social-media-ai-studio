import { useState } from 'react';
import { BarChart3, ChevronDown, PenLine, Smile, WandSparkles, ArrowRight } from 'lucide-react';
import Button from '../common/Button.jsx';
import GenerationProgress from '../common/GenerationProgress.jsx';
import { Sparkle } from '../icons.jsx';
import PlatformSelector from './PlatformSelector.jsx';
import AdvancedOptions from './AdvancedOptions.jsx';
import { POST_LENGTHS, TONES } from './platforms.js';

export default function PostGeneratorForm({ generator }) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const {
    topic,
    setTopic,
    platform,
    setPlatform,
    length,
    setLength,
    tone,
    setTone,
    advanced,
    setAdvancedField,
    topicError,
    topicInputRef,
    generate,
    isLoading,
  } = generator;

  return (
    <section id="pg-input-card" className="pg-card" aria-labelledby="input-card-title">
      <div className="flex items-center gap-4 pb-5">
        <span className="pg-card-icon"><PenLine size={21} /></span>
        <h2 id="input-card-title" className="pg-font-head text-[21px] font-bold text-[#07194F]">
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
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div>
            <label className="pg-label" htmlFor="topic-input">
              Topic / Idea <span className="text-[#F43F5E]" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <input
                ref={topicInputRef}
                id="topic-input"
                type="text"
                className={`pg-input pg-topic-input ${topicError ? 'is-invalid' : ''}`}
                placeholder="e.g. Digital Marketing Tips"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                aria-invalid={Boolean(topicError)}
                aria-describedby={topicError ? 'topic-error' : undefined}
                autoComplete="off"
              />
              <Sparkle size={19} color="#075BFA" className="pg-input-sparkle" />
            </div>
            {topicError && (
              <p id="topic-error" className="mt-1.5 text-[13px] font-medium text-[#E11D48]" role="alert">
                {topicError}
              </p>
            )}
          </div>

          <PlatformSelector value={platform} onChange={setPlatform} />
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="pg-label" htmlFor="length-select">Post Length</label>
            <div className="pg-select-wrap">
              <BarChart3 size={18} className="pg-select-icon text-[#075BFA]" aria-hidden="true" />
              <select
                id="length-select"
                className="pg-input pg-select-native pg-select-with-icon"
                value={length}
                onChange={(e) => setLength(e.target.value)}
              >
                {POST_LENGTHS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown size={16} className="pg-select-chevron" aria-hidden="true" />
            </div>
          </div>

          <div>
            <label className="pg-label" htmlFor="tone-select">
              Tone <span className="text-[#F43F5E]" aria-hidden="true">*</span>
            </label>
            <div className="pg-select-wrap">
              <Smile size={19} className="pg-select-icon fill-[#FFE9B8] text-[#F59E0B]" aria-hidden="true" />
              <select
                id="tone-select"
                className="pg-input pg-select-native pg-select-with-icon"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
              >
                {TONES.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown size={16} className="pg-select-chevron" aria-hidden="true" />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <AdvancedOptions
              open={advancedOpen}
              onToggle={() => setAdvancedOpen((v) => !v)}
              advanced={advanced}
              onFieldChange={setAdvancedField}
            />
          </div>
        </div>

        <div className="mt-7 flex justify-end">
          <Button type="submit" loading={isLoading} className="pg-generate-btn">
            <WandSparkles size={18} aria-hidden="true" />
            {isLoading ? 'Generating…' : 'Generate Post'}
            {!isLoading && <ArrowRight size={16} aria-hidden="true" />}
          </Button>
          <GenerationProgress active={isLoading} stageLabel={generator.generationStage} />
        </div>
      </form>
    </section>
  );
}
