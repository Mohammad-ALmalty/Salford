import { NextFunction, Request, Response, Router } from 'express';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { requireAdmin, requireSelf } from '../middleware/auth';

export const UPLOADS_DIR = path.join(__dirname, '../../uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// الامتداد يُحدَّد من النوع وليس من اسم الملف. SVG و HTML غير مسموحين لأنهما قد يحتويان سكربت
const IMAGES: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif'
};
const MEDIA: Record<string, string> = { ...IMAGES, 'video/mp4': '.mp4', 'video/webm': '.webm' };

const uploader = (types: Record<string, string>, maxMb: number) =>
  multer({
    storage: multer.diskStorage({
      destination: UPLOADS_DIR,
      filename: (_req, file, cb) => cb(null, `${randomUUID()}${types[file.mimetype]}`)
    }),
    limits: { fileSize: maxMb * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) =>
      types[file.mimetype] ? cb(null, true) : cb(new Error('Unsupported file type'))
  }).single('file');

const handle = (upload: ReturnType<typeof uploader>) => (req: Request, res: Response, _next: NextFunction) =>
  upload(req, res, (error: unknown) => {
    if (error || !req.file) {
      res.status(400).json({ success: false, error: (error as Error)?.message || 'No file uploaded' });
      return;
    }
    res.status(201).json({ success: true, data: { url: `/uploads/${req.file.filename}` } });
  });

const router = Router();
router.post('/', requireAdmin, handle(uploader(MEDIA, 300)));
router.post('/avatar/:uid', requireSelf(req => req.params.uid), handle(uploader(IMAGES, 5)));

export default router;
