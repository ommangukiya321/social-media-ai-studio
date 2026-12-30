import { getGroqPromptConfig, isPromptFallbackEnabled } from '../../config/groq.config.js';
import { ApiError } from '../../utils/apiResponse.js';
import { analyzeInput } from './inputAnalyzer.service.js';
import { buildContext } from './contextBuilder.service.js';
import { generatePromptWithGroq } from './groqPromptGenerator.service.js';
import { validateGeneratedPrompt } from './promptValidator.service.js';
import { featureRegistry, getFeatureDefinition } from './featureRegistry.js';

export { isPromptFallbackEnabled };

const MAX_ATTEMPTS = 2;

function fallbackConfigForInjectedGenerator() {
  return {
    provider: 'groq',
    apiKey: '',
    model: 'injected-model',
    baseUrl: 'https://api.groq.com/openai/v1',
    timeoutMs: 20_000,
    fallbackEnabled: false,
  };
}

export function createPromptEngine(deps = {}) {
  const injectedGenerator = typeof deps.groqGenerator === 'function';
  const groqGenerator = injectedGenerator ? deps.groqGenerator : generatePromptWithGroq;
  const configProvider =
    typeof deps.configProvider === 'function'
      ? deps.configProvider
      : injectedGenerator
        ? fallbackConfigForInjectedGenerator
        : getGroqPromptConfig;
  const now = typeof deps.now === 'function' ? deps.now : Date.now;

  async function run({ feature, input, promptProvider, promptModel } = {}) {
    const startedAt = now();

    const definition = getFeatureDefinition(feature);
    if (!definition) {
      throw new ApiError(
        400,
        'INVALID_FEATURE',
        `Unsupported feature. Supported features are: ${Object.keys(featureRegistry).join(', ')}.`
      );
    }
    if (promptProvider !== undefined && promptProvider !== 'groq') {
      throw new ApiError(
        400,
        'UNSUPPORTED_PROMPT_PROVIDER',
        'Groq is the mandatory prompt provider for this engine.'
      );
    }

    const analyzedInput = analyzeInput(feature, input);
    const context = buildContext(feature, analyzedInput);

    let config;
    try {
      config = configProvider();
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(503, 'GROQ_NOT_CONFIGURED', 'Prompt generation AI is not configured on the server.');
    }
    if (typeof promptModel === 'string' && promptModel.trim()) {
      config = { ...config, model: promptModel.trim() };
    }

    let validationFeedback = null;
    let lastValidation = null;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      let result;
      try {
        result = await groqGenerator({
          feature,
          context,
          config,
          validationFeedback: validationFeedback ?? undefined,
        });
      } catch (err) {
        if (err instanceof ApiError) throw err;
        console.error(`Prompt generation failed unexpectedly (feature=${feature}):`, err?.message);
        throw new ApiError(502, 'PROMPT_GENERATION_FAILED', 'Prompt generation failed. Please try again later.');
      }

      const validation = validateGeneratedPrompt(feature, result, context);
      lastValidation = validation;

      if (validation.valid) {
        return {
          success: true,
          feature,
          generatedPrompt: result.generatedPrompt.trim(),
          reasoningSummary: typeof result.reasoningSummary === 'string' ? result.reasoningSummary : '',
          validation: { valid: true, errors: [] },
          promptProvider: 'groq',
          promptModel: result.promptModel || config.model,
          usage: result.usage && typeof result.usage === 'object' ? result.usage : {},
          latencyMs: Math.max(0, now() - startedAt),
        };
      }

      validationFeedback = validation.errors;
    }

    const err = new ApiError(
      502,
      'PROMPT_VALIDATION_FAILED',
      'Generated prompt failed validation and was not used. Please try again.'
    );
    err.validationErrors = lastValidation?.errors ?? [];
    throw err;
  }

  return { run };
}

export const promptEngine = createPromptEngine();

export default promptEngine;
