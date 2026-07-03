import express from 'express';
import { z } from 'zod';
import { memoryStore, isInMemory } from '../config/db.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();
router.use(authRequired);

const taskSchema = z.object({
  title: z.string().min(1),
  subject: z.string().optional(),
  description: z.string().optional(),
  dueDate: z.string().or(z.date()),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  status: z.enum(['todo', 'inprogress', 'done']).default('todo'),
});

router.get('/', async (req, res) => {
  try {
    const store = require('../utils/inMemoryStore');
    const allMyBatches = store.batches.filter((b) =>
      (b.adminIds || []).includes(req.user._id) || (b.teacherIds || []).includes(req.user._id)
    );
    const myBatchIds = new Set(allMyBatches.map((b) => b._id));

    if (req.query.scope === 'batch') {
      const tasks = store.tasks.filter((t) => {
        if (myBatchIds.size === 0) return false;
        const targetBatch = t.assignedToBatch || t.batchId || (t.batch && t.batch._id);
        return targetBatch && myBatchIds.has(String(targetBatch));
      });
      const enriched = tasks.map((t) => {
        const batch = store.batches.find((b) => b._id === (t.assignedToBatch || t.batchId));
        let recipientCount = 0;
        if (batch && Array.isArray(batch.studentIds)) recipientCount = batch.studentIds.length;
        else if (t.recipientIds) recipientCount = t.recipientIds.length;
        return {
          ...t,
          batchName: batch ? batch.name : null,
          assignedToBatch: batch ? batch._id : null,
          recipientCount,
        };
      });
      return res.json({ tasks: enriched });
    }

    const tasks = store.tasks.filter((t) => t.userId === req.user._id);
    res.json({ tasks });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post('/', async (req, res) => {
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
  const data = parsed.data;

  if (isInMemory()) {
    const { nextIdFor } = await import('../utils/inMemoryStore.js');
    const task = {
      _id: nextIdFor(),
      userId: req.userId,
      title: data.title,
      subject: data.subject || '',
      description: data.description || '',
      dueDate: new Date(data.dueDate),
      priority: data.priority,
      status: data.status,
      createdAt: new Date(),
    };
    memoryStore.tasks.push(task);
    return res.status(201).json({ task });
  }

  const Task = (await import('../models/Task.js')).default;
  const task = await Task.create({ ...data, userId: req.userId, dueDate: new Date(data.dueDate) });
  return res.status(201).json({ task });
});

router.put('/:id', async (req, res) => {
  const parsed = taskSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });

  if (isInMemory()) {
    const idx = memoryStore.tasks.findIndex((t) => t._id === req.params.id && t.userId === req.userId);
    if (idx === -1) return res.status(404).json({ error: 'Task not found' });
    const data = parsed.data;
    if (data.dueDate) memoryStore.tasks[idx].dueDate = new Date(data.dueDate);
    Object.assign(memoryStore.tasks[idx], data, { dueDate: data.dueDate ? new Date(data.dueDate) : memoryStore.tasks[idx].dueDate });
    return res.json({ task: memoryStore.tasks[idx] });
  }

  const Task = (await import('../models/Task.js')).default;
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    parsed.data,
    { new: true },
  );
  if (!task) return res.status(404).json({ error: 'Task not found' });
  return res.json({ task });
});

router.delete('/:id', async (req, res) => {
  if (isInMemory()) {
    const idx = memoryStore.tasks.findIndex((t) => t._id === req.params.id && t.userId === req.userId);
    if (idx === -1) return res.status(404).json({ error: 'Task not found' });
    memoryStore.tasks.splice(idx, 1);
    return res.json({ ok: true });
  }
  const Task = (await import('../models/Task.js')).default;
  const result = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!result) return res.status(404).json({ error: 'Task not found' });
  return res.json({ ok: true });
});

export default router;