import express from 'express';
import { z } from 'zod';
import { memoryStore, isInMemory } from '../config/db.js';
import { authRequired } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminOnly.js';

const router = express.Router();
router.use(authRequired);

const entrySchema = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  time: z.string().min(1),
  subject: z.string().min(1),
  room: z.string().optional(),
  teacher: z.string().optional(),
});

router.get('/', async (req, res) => {
  if (isInMemory()) {
    return res.json({ entries: memoryStore.timetable });
  }
  const TimetableEntry = (await import('../models/TimetableEntry.js')).default;
  const entries = await TimetableEntry.find().sort({ day: 1, time: 1 });
  return res.json({ entries });
});

router.post('/', adminOnly, async (req, res) => {
  const parsed = entrySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });

  if (isInMemory()) {
    const { nextIdFor } = await import('../utils/inMemoryStore.js');
    const entry = {
      _id: nextIdFor(),
      ...parsed.data,
      createdAt: new Date(),
    };
    memoryStore.timetable.push(entry);
    return res.status(201).json({ entry });
  }
  const TimetableEntry = (await import('../models/TimetableEntry.js')).default;
  const entry = await TimetableEntry.create(parsed.data);
  return res.status(201).json({ entry });
});

router.put('/:id', adminOnly, async (req, res) => {
  const parsed = entrySchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });

  if (isInMemory()) {
    const idx = memoryStore.timetable.findIndex((e) => e._id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Entry not found' });
    Object.assign(memoryStore.timetable[idx], parsed.data);
    return res.json({ entry: memoryStore.timetable[idx] });
  }
  const TimetableEntry = (await import('../models/TimetableEntry.js')).default;
  const entry = await TimetableEntry.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
  if (!entry) return res.status(404).json({ error: 'Entry not found' });
  return res.json({ entry });
});

router.delete('/:id', adminOnly, async (req, res) => {
  if (isInMemory()) {
    const idx = memoryStore.timetable.findIndex((e) => e._id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Entry not found' });
    memoryStore.timetable.splice(idx, 1);
    return res.json({ ok: true });
  }
  const TimetableEntry = (await import('../models/TimetableEntry.js')).default;
  const result = await TimetableEntry.findByIdAndDelete(req.params.id);
  if (!result) return res.status(404).json({ error: 'Entry not found' });
  return res.json({ ok: true });
});

export default router;