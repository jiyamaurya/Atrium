import express from 'express';
import { z } from 'zod';
import { memoryStore, isInMemory } from '../config/db.js';
import { authRequired } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminOnly.js';

const router = express.Router();
router.use(authRequired);

const noticeSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  category: z.enum(['Exam', 'Event', 'General']).default('General'),
  fileUrl: z.string().optional(),
});

router.get('/', async (req, res) => {
  if (isInMemory()) {
    const notices = [...memoryStore.notices].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json({ notices });
  }
  const Notice = (await import('../models/Notice.js')).default;
  const notices = await Notice.find().sort({ createdAt: -1 });
  return res.json({ notices });
});

router.post('/', adminOnly, async (req, res) => {
  const parsed = noticeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });

  if (isInMemory()) {
    const { nextIdFor } = await import('../utils/inMemoryStore.js');
    const notice = {
      _id: nextIdFor(),
      adminId: req.userId,
      adminName: req.user?.name || 'Admin',
      ...parsed.data,
      createdAt: new Date(),
    };
    memoryStore.notices.unshift(notice);
    return res.status(201).json({ notice });
  }
  const Notice = (await import('../models/Notice.js')).default;
  const notice = await Notice.create({
    adminId: req.userId,
    adminName: req.user.name,
    ...parsed.data,
  });
  return res.status(201).json({ notice });
});

router.delete('/:id', adminOnly, async (req, res) => {
  if (isInMemory()) {
    const idx = memoryStore.notices.findIndex((n) => n._id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Notice not found' });
    memoryStore.notices.splice(idx, 1);
    return res.json({ ok: true });
  }
  const Notice = (await import('../models/Notice.js')).default;
  const result = await Notice.findByIdAndDelete(req.params.id);
  if (!result) return res.status(404).json({ error: 'Notice not found' });
  return res.json({ ok: true });
});

export default router;