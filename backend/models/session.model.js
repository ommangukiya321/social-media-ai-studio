import mongoose from 'mongoose';

const pageVisitSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, trim: true, maxlength: 300 },
    title: { type: String, default: '', trim: true, maxlength: 160 },
    visitedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    jwtId: {
      type: String,
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    userEmail: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
    },
    isAuthenticated: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    currentPage: {
      type: String,
      default: '/',
      trim: true,
      maxlength: 300,
    },
    visitedPages: {
      type: [pageVisitSchema],
      default: [],
    },
    userAgent: {
      type: String,
      default: '',
      maxlength: 512,
    },
    ipAddress: {
      type: String,
      default: '',
      maxlength: 100,
    },
    lastSeenAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
  },
  {
    timestamps: true,
    collection: 'sessions',
  }
);

export const Session = mongoose.models.Session || mongoose.model('Session', sessionSchema);
export default Session;
