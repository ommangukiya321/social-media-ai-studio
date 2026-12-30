import mongoose from 'mongoose';
import { POST_PLATFORMS } from '../utils/postPromptBuilder.js';

const ideaItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    emoji: { type: String, trim: true, default: '✨' },
  },
  { _id: false }
);

const postIdeaSchema = new mongoose.Schema(
  {
    feature: { type: String, default: 'ideas', immutable: true },
    topic: { type: String, required: [true, 'Topic is required.'], trim: true },
    platform: {
      type: String,
      required: true,
      enum: POST_PLATFORMS,
      default: 'instagram',
      trim: true,
    },
    category: { type: String, trim: true, default: '' },
    audience: { type: String, trim: true, default: '' },
    format: { type: String, trim: true, default: 'reels' },
    style: { type: String, trim: true, default: 'creative' },
    tone: { type: String, trim: true, default: 'professional' },
    language: { type: String, trim: true, default: 'en' },
    count: { type: Number, default: 5 },
    ideas: { type: [ideaItemSchema], required: true, default: [] },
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

postIdeaSchema.index({ platform: 1, createdAt: -1 });
postIdeaSchema.index({ createdAt: -1 });

const PostIdea = mongoose.models.PostIdea || mongoose.model('PostIdea', postIdeaSchema, 'aipostideas');

export default PostIdea;
