import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { memoryStore, isInMemory } from '../config/db.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();
router.use(authRequired);

const profileSchema = z.object({
  name: z.string().min(2).optional(),
  studentId: z.string().optional(),
  branch: z.string().optional(),
  year: z.string().optional(),
  phone: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

router.get('/', async (req, res) => {
  const { password: _omit, ...safe } = req.user;
  return res.json({ user: safe });
});

router.put('/', async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed' });

  if (isInMemory()) {
    const idx = memoryStore.users.findIndex((u) => u._id === req.userId);
    if (idx === -1) return res.status(404).json({ error: 'User not found' });
    Object.assign(memoryStore.users[idx], parsed.data);
    const { password: _p, ...safe } = memoryStore.users[idx];
    return res.json({ user: safe });
  }
  const User = (await import('../models/User.js')).default;
  const user = await User.findByIdAndUpdate(req.userId, parsed.data, { new: true });
  return res.json({ user });
});

router.post('/avatar', async (req, res) => {
  const { avatar } = req.body || {};
  if (!avatar || typeof avatar !== 'string') return res.status(400).json({ error: 'avatar URL required' });

  if (isInMemory()) {
    const idx = memoryStore.users.findIndex((u) => u._id === req.userId);
    if (idx === -1) return res.status(404).json({ error: 'User not found' });
    memoryStore.users[idx].avatar = avatar;
    const { password: _p, ...safe } = memoryStore.users[idx];
    return res.json({ user: safe });
  }
  const User = (await import('../models/User.js')).default;
  const user = await User.findByIdAndUpdate(req.userId, { avatar }, { new: true });
  return res.json({ user });
});

router.post('/password', async (req, res) => {
  const parsed = passwordSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed' });

  const ok = await bcrypt.compare(parsed.data.currentPassword, req.user.password);
  if (!ok) return res.status(401).json({ error: 'Current password is incorrect' });

  const hashed = await bcrypt.hash(parsed.data.newPassword, 10);
  if (isInMemory()) {
    const idx = memoryStore.users.findIndex((u) => u._id === req.userId);
    if (idx === -1) return res.status(404).json({ error: 'User not found' });
    memoryStore.users[idx].password = hashed;
  } else {
    const User = (await import('../models/User.js')).default;
    await User.findByIdAndUpdate(req.userId, { password: hashed });
  }
  return res.json({ ok: true });
});

router.delete('/', async (req, res) => {
  if (isInMemory()) {
    memoryStore.users = memoryStore.users.filter((u) => u._id !== req.userId);
    memoryStore.tasks = memoryStore.tasks.filter((t) => t.userId !== req.userId);
    memoryStore.notes = memoryStore.notes.filter((n) => n.userId !== req.userId);
    memoryStore.attendance = memoryStore.attendance.filter((a) => a.userId !== req.userId);
  } else {
    const User = (await import('../models/User.js')).default;
    const Task = (await import('../models/Task.js')).default;
    const Note = (await import('../models/Note.js')).default;
    const Attendance = (await import('../models/Attendance.js')).default;
    await Promise.all([
      User.findByIdAndDelete(req.userId),
      Task.deleteMany({ userId: req.userId }),
      Note.deleteMany({ userId: req.userId }),
      Attendance.deleteMany({ userId: req.userId }),
    ]);
  }
  res.clearCookie('token');
  return res.json({ ok: true });
});

export default router;