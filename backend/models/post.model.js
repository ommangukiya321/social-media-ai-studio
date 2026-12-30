import mongoose from 'mongoose';
import { POST_PLATFORMS } from '../utils/postPromptBuilder.js';

const postSchema = new mongoose.Schema(
  {
    topic: { type: String, required: [true, 'Topic is required.'], trim: true },
    platform: {
      type: String,
      required: true,
      enum: POST_PLATFORMS,
      default: 'instagram',
      trim: true,
    },
    length: { type: String, trim: true, default: 'standard' },
    tone: { type: String, trim: true, default: 'professional' },
    audience: { type: String, trim: true, default: '' },
    keywords: { type: String, trim: true, default: '' },
    callToAction: { type: String, trim: true, default: 'none' },
    language: { type: String, trim: true, default: 'en' },
    content: { type: String, required: [true, 'Generated content is required.'], trim: true },
    hashtags: { type: [String], default: [] },
    enhancedPrompt: { type: String, trim: true },
    provider: { type: String, trim: true },
    model: { type: String, trim: true },
  },
  { timestamps: true }
);

postSchema.index({ platform: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });

const Post = mongoose.models.Post || mongoose.model('Post', postSchema, 'aiposts');

export default Post;
