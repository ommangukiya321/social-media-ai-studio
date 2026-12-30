import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    originalPrompt: {
      type: String,
      required: [true, 'Original prompt is required.'],
      trim: true,
    },
    enhancedPrompt: {
      type: String,
      required: [true, 'Enhanced prompt is required.'],
      trim: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL (Cloudinary secure_url) is required.'],
      trim: true,
    },
    publicId: {
      type: String,
      required: [true, 'Public ID (Cloudinary public_id) is required.'],
      trim: true,
    },
    format: {
      type: String,
      trim: true,
    },
    width: {
      type: Number,
    },
    height: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

imageSchema.index({ createdAt: -1 });

const Image =
  mongoose.models.Image || mongoose.model('Image', imageSchema, 'aiimages');

export default Image;
