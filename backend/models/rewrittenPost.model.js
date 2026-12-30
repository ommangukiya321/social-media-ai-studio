import mongoose from 'mongoose';
import { POST_PLATFORMS } from '../utils/postPromptBuilder.js';

const rewrittenPostSchema = new mongoose.Schema(
  {
    feature: { type: String, default: 'rewriter', immutable: true },
    original: { type: String, required: [true, 'Original post is required.'], trim: true },
    platform: {
      type: String,
      required: true,
      enum: POST_PLATFORMS,
      default: 'instagram',
      trim: true,
    },
    tone: { type: String, trim: true, default: 'professional' },
    style: { type: String, trim: true, default: 'engaging' },
    length: { type: String, trim: true, default: 'medium' },
    language: { type: String, trim: true, default: 'en' },
    count: { type: Number, default: 5 },
    variations: { type: [String], required: true, default: [] },
    provider: { type: String, trim: true, default: 'gemini' },
    model: { type: String, trim: true },
    promptMetadata: {
      promptProvider: { type: String, trim: true },
      promptModel: { type: String, trim: true },
      reasoningSummary: { type: String, trim: true },
      latencyMs: { type: Number },
      enhancedPrompt: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

rewrittenPostSchema.index({ platform: 1, createdAt: -1 });
rewrittenPostSchema.index({ createdAt: -1 });

const RewrittenPost =
  mongoose.models.RewrittenPost ||
  mongoose.model('RewrittenPost', rewrittenPostSchema, 'airewrittenposts');

export default RewrittenPost;
