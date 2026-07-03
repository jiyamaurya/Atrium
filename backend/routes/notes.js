import express from 'express';
import { z } from 'zod';
import { memoryStore, isInMemory } from '../config/db.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();
router.use(authRequired);

const noteSchema = z.object({
  title: z.string().min(1),
  content: z.string().optional(),
  subject: z.string().optional(),
  isPinned: z.boolean().optional(),
  attachments: z.array(z.object({ url: z.string(), filename: z.string() })).optional(),
});

router.get('/', async (req, res) => {
  if (isInMemory()) {
    const notes = memoryStore.notes
      .filter((n) => n.userId === req.userId)
      .sort((a, b) => (b.isPinned - a.isPinned) || (new Date(b.createdAt) - new Date(a.createdAt)));
    return res.json({ notes });
  }
  const Note = (await import('../models/Note.js')).default;
  const notes = await Note.find({ userId: req.userId }).sort({ isPinned: -1, createdAt: -1 });
  return res.json({ notes });
});

router.post('/', async (req, res) => {
  const parsed = noteSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });

  if (isInMemory()) {
    const { nextIdFor } = await import('../utils/inMemoryStore.js');
    const note = {
      _id: nextIdFor(),
      userId: req.userId,
      ...parsed.data,
      createdAt: new Date(),
    };
    memoryStore.notes.push(note);
    return res.status(201).json({ note });
  }
  const Note = (await import('../models/Note.js')).default;
  const note = await Note.create({ ...parsed.data, userId: req.userId });
  return res.status(201).json({ note });
});

router.put('/:id', async (req, res) => {
  const parsed = noteSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });

  if (isInMemory()) {
    const idx = memoryStore.notes.findIndex((n) => n._id === req.params.id && n.userId === req.userId);
    if (idx === -1) return res.status(404).json({ error: 'Note not found' });
    Object.assign(memoryStore.notes[idx], parsed.data);
    return res.json({ note: memoryStore.notes[idx] });
  }
  const Note = (await import('../models/Note.js')).default;
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    parsed.data,
    { new: true },
  );
  if (!note) return res.status(404).json({ error: 'Note not found' });
  return res.json({ note });
});

router.delete('/:id', async (req, res) => {
  if (isInMemory()) {
    const idx = memoryStore.notes.findIndex((n) => n._id === req.params.id && n.userId === req.userId);
    if (idx === -1) return res.status(404).json({ error: 'Note not found' });
    memoryStore.notes.splice(idx, 1);
    return res.json({ ok: true });
  }
  const Note = (await import('../models/Note.js')).default;
  const result = await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!result) return res.status(404).json({ error: 'Note not found' });
  return res.json({ ok: true });
});

export default router;