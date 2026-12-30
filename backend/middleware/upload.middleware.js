import multer from 'multer';
import { ApiError } from '../utils/apiResponse.js';

export const CAPTION_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const CAPTION_IMAGE_MAX_BYTES = 7 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: CAPTION_IMAGE_MAX_BYTES, files: 1 },
  fileFilter(req, file, cb) {
    if (!CAPTION_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      cb(new ApiError(400, 'INVALID_IMAGE_TYPE', 'Uploaded image must be a JPG, PNG or WEBP file.'));
      return;
    }
    cb(null, true);
  },
});

export function imageFileToDataUrl(file) {
  if (!file?.buffer?.length) return null;
  return `data:${file.mimetype || 'image/jpeg'};base64,${file.buffer.toString('base64')}`;
}

export function captionUploadMiddleware(req, res, next) {
  if (!String(req.headers['content-type'] || '').toLowerCase().includes('multipart/form-data')) {
    return next();
  }
  upload.single('image')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      return next(
        err.code === 'LIMIT_FILE_SIZE'
          ? new ApiError(413, 'IMAGE_TOO_LARGE', 'Uploaded image must be at most 7MB.')
          : new ApiError(400, 'INVALID_UPLOAD', 'Image upload was malformed. Send one file in the "image" field.')
      );
    }
    return next(err);
  });
}

export default captionUploadMiddleware;
