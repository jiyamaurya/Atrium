import 'dotenv/config';
console.log(process.env.MONGODB_URI);
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';

import authRoutes from './routes/auth.js';
import taskRoutes from './routes/tasks.js';
import timetableRoutes from './routes/timetable.js';
import attendanceRoutes from './routes/attendance.js';
import noticeRoutes from './routes/notices.js';
import noteRoutes from './routes/notes.js';
import profileRoutes from './routes/profile.js';
import batchRoutes from './routes/batches.js';
import uploadRoutes from './routes/upload.js';

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

const limiter = rateLimit({ windowMs: 60 * 1000, max: 200 });
app.use('/api/', limiter);

app.get('/api/health', (req, res) =>
  res.json({ ok: true, time: new Date().toISOString(), seed: process.env.DISABLE_SEED === 'true' ? 'disabled' : 'minimal' }),
);

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/upload', uploadRoutes);

app.use((err, req, res, next) => {
  console.error('[error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

(async () => {
  await connectDB();
  app.listen(PORT, () => {
    const seedMode = process.env.DISABLE_SEED === 'true' ? 'completely disabled' : 'minimal (1 demo student + 1 demo faculty)';
    console.log(`[server] Atrium API running on http://localhost:${PORT}`);
    console.log(`[seed] ${seedMode}`);
  });
})();