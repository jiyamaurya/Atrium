import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = (path.extname(file.originalname) || '').toLowerCase().slice(0, 8);
    const safeBase = path
      .basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-z0-9_\-]/gi, '_')
      .slice(0, 60);
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

const allowedExt = /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|md|rtf|jpg|jpeg|png|gif|webp|svg|mp3|mp4|webm|zip|rar|7z)$/i;

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok =
      allowedExt.test(file.originalname) &&
      !/\.(exe|bat|sh|cmd|msi)$/i.test(file.originalname);
    cb(ok ? null : new Error('File type not allowed'), ok);
  },
});

router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const proto = req.headers['x-forwarded-proto'] || req.protocol;
  const host = req.headers.host;
  const url = `${proto}://${host}/uploads/${req.file.filename}`;
  res.json({
    file: {
      url,
      name: req.file.originalname,
      size: req.file.size,
      mime: req.file.mimetype,
    },
  });
});

export default router;
