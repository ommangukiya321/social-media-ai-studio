import { useState } from 'react';
import { IdCard, Sparkles } from 'lucide-react';

const EXAMPLE_PROMPTS = [
  'A futuristic city at night, neon lights reflecting on wet streets',
  'A serene mountain lake at sunset, golden light over calm water',
  'A cozy coffee shop interior, warm morning light, soft illustration style',
  'A cute robot drinking coffee, 3D render, studio lighting',
];

export function PromptInput({ value, onChange, error, inputRef }) {
  const [exampleIndex, setExampleIndex] = useState(0);

  const nextExample = () => {
    const next = EXAMPLE_PROMPTS[exampleIndex % EXAMPLE_PROMPTS.length];
    setExampleIndex((i) => i + 1);
    onChange(next);
    inputRef?.current?.focus();
  };

  return (
    <div>
      <label className="pg-label" htmlFor="image-prompt-input">
        1. Description / Prompt <span className="text-[#F43F5E]" aria-hidden="true">*</span>
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id="image-prompt-input"
          type="text"
          className={`pg-input pg-topic-input ${error ? 'is-invalid' : ''}`}
          placeholder="A futuristic city at night..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'prompt-error' : undefined}
          autoComplete="off"
        />
        <button
          type="button"
          className="ig-prompt-sparkle-btn"
          onClick={nextExample}
          title="Try an example prompt"
          aria-label="Fill in an example prompt"
        >
          <Sparkles size={18} aria-hidden="true" />
        </button>
      </div>
      {error && (
        <p id="prompt-error" className="mt-1.5 text-[13px] font-medium text-[#E11D48]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function PostContentInput({ value, onChange }) {
  return (
    <div>
      <label className="pg-label" htmlFor="image-post-content-input">
        2. Post Content <span className="font-medium text-[#5B6B8C]">(Optional)</span>
      </label>
      <div className="relative">
        <input
          id="image-post-content-input"
          type="text"
          className="pg-input pg-topic-input"
          placeholder="Add your post content here..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
        />
        <IdCard size={19} className="pg-input-sparkle text-[#075BFA]" aria-hidden="true" />
      </div>
    </div>
  );
}
