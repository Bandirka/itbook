import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { config } from '../config.js';
import { AppError } from '../errors.js';

const extensions = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

const storage = multer.diskStorage({
  destination: config.uploadDir,
  filename(req, file, callback) {
    callback(null, randomUUID() + extensions.get(file.mimetype));
  },
});

export const uploadRoomPhoto = multer({
  storage,
  fileFilter(req, file, callback) {
    if (!extensions.has(file.mimetype)) {
      return callback(new AppError(400, 'VALIDATION', 'Недопустимый тип файла'));
    }
    callback(null, true);
  },
  limits: { fileSize: config.maxPhotoMb * 1024 * 1024 },
}).single('photo');
