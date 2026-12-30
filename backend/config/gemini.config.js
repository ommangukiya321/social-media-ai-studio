import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ApiError } from "../utils/apiResponse.js";

const backendDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
dotenv.config({ path: path.join(backendDir, ".env") });

export const GEMINI_FEATURE_KEY_ENV = {
  caption: "GEMINI_CAPTION_API_KEY",
  hashtag: "GEMINI_HASHTAG_API_KEY",
  ideas: "GEMINI_IDEAS_API_KEY",
  rewriter: "GEMINI_REWRITER_API_KEY",
};

export const GEMINI_FEATURE_MODEL_ENV = {
  caption: "GEMINI_CAPTION_MODEL",
  hashtag: "GEMINI_HASHTAG_MODEL",
  ideas: "GEMINI_IDEAS_MODEL",
  rewriter: "GEMINI_REWRITER_MODEL",
};

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_GEMINI_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/";
export function getGeminiConfig(feature, env = process.env) {
  const keyEnvName = GEMINI_FEATURE_KEY_ENV[feature];
  if (!keyEnvName) {
    throw new ApiError(
      400,
      "INVALID_FEATURE",
      `Unsupported Gemini feature: ${String(feature)}.`,
    );
  }
  const apiKey = env?.[keyEnvName]?.trim();
  if (!apiKey) {
    throw new ApiError(
      503,
      `${feature.toUpperCase()}_NOT_CONFIGURED`,
      `Gemini API key for ${feature} is not configured. Add ${keyEnvName} to backend/.env, then restart the backend.`,
    );
  }
  const modelEnvName = GEMINI_FEATURE_MODEL_ENV[feature];
  const model =
    env?.[modelEnvName]?.trim() ||
    env?.GEMINI_MODEL?.trim() ||
    DEFAULT_GEMINI_MODEL;
  const baseUrl = (
    env?.GEMINI_BASE_URL?.trim() || DEFAULT_GEMINI_BASE_URL
  ).replace(/\/+$/, "");

  return { provider: "gemini", apiKey, model, baseUrl, feature };
}

export default getGeminiConfig;
