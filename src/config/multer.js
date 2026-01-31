import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Allowed file extensions
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

// MIME type whitelist
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

// Max file size: 2MB
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB in bytes

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../uploads/rooms/gallery');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Get room ID from request body for filename generation
    const roomId = req.body.roomId || req.params.id;
    const timestamp = Date.now();
    const uuid = crypto.randomUUID();
    const ext = path.extname(file.originalname).toLowerCase();
    
    // Format: room-{room_id}-{uuid}-{timestamp}.ext
    const filename = `room-${roomId}-${uuid}-${timestamp}${ext}`;
    cb(null, filename);
  },
});

// File filter for validation
const fileFilter = (req, file, cb) => {
  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(new Error(`Invalid file type. Only ${ALLOWED_EXTENSIONS.join(', ')} are allowed.`), false);
  }

  // Check file extension
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new Error(`Invalid file extension. Only ${ALLOWED_EXTENSIONS.join(', ')} are allowed.`), false);
  }

  cb(null, true);
};

// Multer configuration
export const uploadRoomPhotos = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
  fileFilter,
});

// Rate limiting middleware (simple in-memory rate limiter)
const uploadAttempts = new Map();

export const checkUploadRateLimit = (req, res, next) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
      data: null,
    });
  }

  const key = `${userId}-upload`;
  const now = Date.now();
  const window = 60 * 1000; // 1 minute window
  const maxAttempts = 10; // Max 10 uploads per minute

  if (uploadAttempts.has(key)) {
    const attempts = uploadAttempts.get(key);
    
    // Remove attempts outside of time window
    attempts.count = attempts.count.filter(time => now - time < window);
    
    if (attempts.count.length >= maxAttempts) {
      return res.status(429).json({
        success: false,
        message: 'Too many upload attempts. Please try again later.',
        data: null,
      });
    }
    
    attempts.count.push(now);
  } else {
    uploadAttempts.set(key, { count: [now] });
  }

  next();
};

// Clean up old rate limit entries periodically
setInterval(() => {
  const now = Date.now();
  const window = 60 * 1000;
  
  for (const [key, attempts] of uploadAttempts.entries()) {
    attempts.count = attempts.count.filter(time => now - time < window);
    if (attempts.count.length === 0) {
      uploadAttempts.delete(key);
    }
  }
}, 60 * 1000); // Clean up every minute
