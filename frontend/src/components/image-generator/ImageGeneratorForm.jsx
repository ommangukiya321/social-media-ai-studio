import { PenLine, WandSparkles, ArrowRight } from 'lucide-react';
import Button from '../common/Button.jsx';
import GenerationProgress from '../common/GenerationProgress.jsx';
import PlatformSelector from '../post-generator/PlatformSelector.jsx';
import { PromptInput, PostContentInput } from './PromptInput.jsx';
import ImageSizeSelector from './ImageSizeSelector.jsx';
import TextOnImage from './TextOnImage.jsx';

export default function ImageGeneratorForm({ generator }) {
  const {
    prompt,
    setPrompt,
    postContent,
    setPostContent,
    platform,
    setPlatform,
    imageSize,
    setImageSize,
    textOnImage,
    setTextOnImage,
    imageText,
    setImageText,
    promptError,
    imageTextError,
    promptInputRef,
    imageTextInputRef,
    generate,
    canGenerate,
    isLoading,
  } = generator;

  return (
    <section id="ig-input-card" className="pg-card ig-card" aria-labelledby="ig-input-title">
      <span className="ig-card-tab">
        <PenLine size={16} aria-hidden="true" /> <span id="ig-input-title">Your Input</span>
      </span>

      <form
        className="ig-form-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (!isLoading) generate();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
            e.preventDefault();
            if (!isLoading) generate();
          }
        }}
        noValidate
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <PromptInput
            value={prompt}
            onChange={setPrompt}
            error={promptError}
            inputRef={promptInputRef}
          />
          <PostContentInput value={postContent} onChange={setPostContent} />
        </div>

        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-2">
          <PlatformSelector value={platform} onChange={setPlatform} label="3. Platform Selection" />
          <ImageSizeSelector value={imageSize} onChange={setImageSize} />
          <div className="lg:col-span-2 xl:col-span-1">
            <TextOnImage
              enabled={textOnImage}
              onToggle={setTextOnImage}
              text={imageText}
              onTextChange={setImageText}
              error={imageTextError}
              inputRef={imageTextInputRef}
            />
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-4">
          {!canGenerate && !isLoading && (
            <span className="text-[13px] font-medium text-[#93A7D9]">
              Describe your image above to enable generation
            </span>
          )}
          <Button type="submit" loading={isLoading} disabled={!canGenerate} className="pg-generate-btn">
            <WandSparkles size={18} aria-hidden="true" />
            {isLoading ? 'Generating…' : 'Generate Image'}
            {!isLoading && <ArrowRight size={16} aria-hidden="true" />}
          </Button>
          <GenerationProgress active={isLoading} stageLabel={generator.generationStage} />
        </div>
      </form>
    </section>
  );
}
