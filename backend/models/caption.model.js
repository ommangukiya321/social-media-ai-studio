import mongoose from 'mongoose';
import { POST_PLATFORMS } from '../utils/postPromptBuilder.js';

const captionSchema = new mongoose.Schema(
  {
    feature: { type: String, default: 'caption', immutable: true },
    description: { type: String, required: [true, 'Description is required.'], trim: true },
    hasImage: { type: Boolean, default: false },
    imageDescription: { type: String, trim: true, default: null },
    imageUrl: { type: String, trim: true, default: null },
    platform: {
      type: String,
      required: true,
      enum: POST_PLATFORMS,
      default: 'instagram',
      trim: true,
    },
    tone: { type: String, trim: true, default: 'friendly' },
    style: { type: String, trim: true, default: 'creative' },
    length: { type: String, trim: true, default: 'standard' },
    language: { type: String, trim: true, default: 'en' },
    keywords: { type: String, trim: true, default: '' },
    audience: { type: String, trim: true, default: '' },
    callToAction: { type: String, trim: true, default: 'none' },
    captions: { type: [String], required: true, default: [] },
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

captionSchema.index({ platform: 1, createdAt: -1 });
captionSchema.index({ createdAt: -1 });

const Caption = mongoose.models.Caption || mongoose.model('Caption', captionSchema, 'aicaptions');

export default Caption;
