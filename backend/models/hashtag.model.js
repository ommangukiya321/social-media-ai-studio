import mongoose from 'mongoose';
import { POST_PLATFORMS } from '../utils/postPromptBuilder.js';

const hashtagSchema = new mongoose.Schema(
  {
    feature: { type: String, default: 'hashtag', immutable: true },
    content: { type: String, required: [true, 'Content is required.'], trim: true },
    platform: {
      type: String,
      required: true,
      enum: POST_PLATFORMS,
      default: 'instagram',
      trim: true,
    },
    category: { type: String, trim: true, default: '' },
    count: { type: Number, default: 5 },
    language: { type: String, trim: true, default: 'en' },
    hashtags: { type: [String], required: true, default: [] },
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

hashtagSchema.index({ platform: 1, createdAt: -1 });
hashtagSchema.index({ createdAt: -1 });

const Hashtag = mongoose.models.Hashtag || mongoose.model('Hashtag', hashtagSchema, 'aihashtags');

export default Hashtag;
