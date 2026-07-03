import express from 'express';
import { z } from 'zod';
import { memoryStore, isInMemory } from '../config/db.js';
import { authRequired } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminOnly.js';
import { nextIdFor } from '../utils/inMemoryStore.js';

const router = express.Router();
router.use(authRequired);

const batchSchema = z.object({
  enrollmentYear: z.string().regex(/^\d{4}$/, 'Year must be 4 digits'),
  branch: z.string().min(2).max(10),
  branchName: z.string().optional(),
  section: z.string().min(1).max(2),
  subject: z.string().optional(),
});

// Helper: derive name from parts — format is BRANCH-YEAR-SECTION
// e.g., CS-2024-A (matches student ID convention)
function buildName(enrollmentYear, branch, section) {
  return `${branch.toUpperCase()}-${enrollmentYear}-${section.toUpperCase()}`;
}

// List batches the admin teaches (or all if ?all=true)
router.get('/', adminOnly, async (req, res) => {
  if (isInMemory()) {
    const all = req.query.all === 'true';
    const batches = all
      ? memoryStore.batches
      : memoryStore.batches.filter((b) => (b.adminIds || []).includes(req.userId));
    return res.json({ batches });
  }
  const Batch = (await import('../models/Batch.js')).default;
  const all = req.query.all === 'true';
  const filter = all ? {} : { adminIds: req.userId };
  const batches = await Batch.find(filter).sort({ name: 1 });
  return res.json({ batches });
});

// Create batch (admin incharges it)
router.post('/', adminOnly, async (req, res) => {
  const parsed = batchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });

  const name = buildName(parsed.data.enrollmentYear, parsed.data.branch, parsed.data.section);

  if (isInMemory()) {
    if (memoryStore.batches.some((b) => b.name === name)) {
      return res.status(409).json({ error: `Batch "${name}" already exists` });
    }
    const batch = {
      _id: nextIdFor(),
      ...parsed.data,
      branch: parsed.data.branch.toUpperCase(),
      section: parsed.data.section.toUpperCase(),
      name,
      adminIds: [req.userId],
      studentIds: [],
      createdAt: new Date(),
    };
    memoryStore.batches.push(batch);
    return res.status(201).json({ batch });
  }
  const Batch = (await import('../models/Batch.js')).default;
  const exists = await Batch.findOne({ name });
  if (exists) return res.status(409).json({ error: `Batch "${name}" already exists` });
  const batch = await Batch.create({
    ...parsed.data,
    branch: parsed.data.branch.toUpperCase(),
    section: parsed.data.section.toUpperCase(),
    name,
    adminIds: [req.userId],
    studentIds: [],
  });
  return res.status(201).json({ batch });
});

// Get batch detail (with students + admins)
router.get('/:id', adminOnly, async (req, res) => {
  if (isInMemory()) {
    const batch = memoryStore.batches.find((b) => b._id === req.params.id);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    const students = memoryStore.users
      .filter((u) => (batch.studentIds || []).includes(u._id))
      .map(({ password, ...u }) => u);
    const admins = memoryStore.users
      .filter((u) => (batch.adminIds || []).includes(u._id))
      .map(({ password, ...u }) => u);
    return res.json({ batch, students, admins });
  }
  const Batch = (await import('../models/Batch.js')).default;
  const User = (await import('../models/User.js')).default;
  const batch = await Batch.findById(req.params.id);
  if (!batch) return res.status(404).json({ error: 'Batch not found' });
  const [students, admins] = await Promise.all([
    User.find({ _id: { $in: batch.studentIds } }, { password: 0 }),
    User.find({ _id: { $in: batch.adminIds } }, { password: 0 }),
  ]);
  return res.json({ batch, students, admins });
});

// Edit batch
router.put('/:id', adminOnly, async (req, res) => {
  const parsed = batchSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed' });

  if (isInMemory()) {
    const idx = memoryStore.batches.findIndex((b) => b._id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Batch not found' });
    Object.assign(memoryStore.batches[idx], parsed.data);
    // Recompute name if parts changed
    const b = memoryStore.batches[idx];
    memoryStore.batches[idx].name = buildName(b.enrollmentYear, b.branch, b.section);
    return res.json({ batch: memoryStore.batches[idx] });
  }
  const Batch = (await import('../models/Batch.js')).default;
  const existing = await Batch.findById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Batch not found' });
  Object.assign(existing, parsed.data);
  existing.name = buildName(existing.enrollmentYear, existing.branch, existing.section);
  await existing.save();
  return res.json({ batch: existing });
});

// Delete batch
router.delete('/:id', adminOnly, async (req, res) => {
  if (isInMemory()) {
    const idx = memoryStore.batches.findIndex((b) => b._id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Batch not found' });
    memoryStore.batches.splice(idx, 1);
    return res.json({ ok: true });
  }
  const Batch = (await import('../models/Batch.js')).default;
  const result = await Batch.findByIdAndDelete(req.params.id);
  if (!result) return res.status(404).json({ error: 'Batch not found' });
  return res.json({ ok: true });
});

// Add student to batch by email OR studentId
router.post('/:id/students', adminOnly, async (req, res) => {
  const { identifier } = req.body || {};
  if (!identifier) return res.status(400).json({ error: 'Provide student email or studentId' });

  if (isInMemory()) {
    const student = memoryStore.users.find(
      (u) => u.role === 'student' && (u.email === identifier || u.studentId === identifier),
    );
    if (!student) return res.status(404).json({ error: 'Student not found' });
    const batch = memoryStore.batches.find((b) => b._id === req.params.id);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    if (!batch.studentIds) batch.studentIds = [];
    if (!batch.studentIds.includes(student._id)) batch.studentIds.push(student._id);
    const { password, ...safe } = student;
    return res.json({ batch, student: safe });
  }

  const Batch = (await import('../models/Batch.js')).default;
  const User = (await import('../models/User.js')).default;
  const student = await User.findOne({ role: 'student', $or: [{ email: identifier }, { studentId: identifier }] });
  if (!student) return res.status(404).json({ error: 'Student not found' });
  const batch = await Batch.findById(req.params.id);
  if (!batch) return res.status(404).json({ error: 'Batch not found' });
  if (!batch.studentIds.map(String).includes(String(student._id))) batch.studentIds.push(student._id);
  await batch.save();
  return res.json({ batch, student: { _id: student._id, name: student.name, email: student.email, studentId: student.studentId } });
});

// Remove student from batch
router.delete('/:id/students/:studentId', adminOnly, async (req, res) => {
  if (isInMemory()) {
    const batch = memoryStore.batches.find((b) => b._id === req.params.id);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    batch.studentIds = (batch.studentIds || []).filter((id) => id !== req.params.studentId);
    return res.json({ batch });
  }
  const Batch = (await import('../models/Batch.js')).default;
  const batch = await Batch.findById(req.params.id);
  if (!batch) return res.status(404).json({ error: 'Batch not found' });
  batch.studentIds = batch.studentIds.filter((id) => String(id) !== req.params.studentId);
  await batch.save();
  return res.json({ batch });
});

// Mark attendance for whole batch on a date
router.post('/:id/attendance', adminOnly, async (req, res) => {
  const { date, records } = req.body || {};
  if (!date || !Array.isArray(records)) return res.status(400).json({ error: 'date and records[] required' });

  if (isInMemory()) {
    const batch = memoryStore.batches.find((b) => b._id === req.params.id);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    const created = [];
    for (const r of records) {
      const rec = {
        _id: nextIdFor(),
        userId: r.studentId,
        subject: r.subject || batch.subject || 'General',
        date: new Date(date),
        status: r.status === 'absent' ? 'absent' : 'present',
        createdAt: new Date(),
      };
      memoryStore.attendance.push(rec);
      created.push(rec);
    }
    return res.status(201).json({ records: created });
  }

  const Attendance = (await import('../models/Attendance.js')).default;
  const docs = records.map((r) => ({
    userId: r.studentId,
    subject: r.subject || 'General',
    date: new Date(date),
    status: r.status === 'absent' ? 'absent' : 'present',
  }));
  const created = await Attendance.insertMany(docs);
  return res.status(201).json({ records: created });
});

// Get attendance for a batch (grouped by date)
router.get('/:id/attendance', adminOnly, async (req, res) => {
  if (isInMemory()) {
    const batch = memoryStore.batches.find((b) => b._id === req.params.id);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    const records = memoryStore.attendance.filter((a) => (batch.studentIds || []).includes(a.userId));
    return res.json({ records });
  }
  const Batch = (await import('../models/Batch.js')).default;
  const Attendance = (await import('../models/Attendance.js')).default;
  const batch = await Batch.findById(req.params.id);
  if (!batch) return res.status(404).json({ error: 'Batch not found' });
  const records = await Attendance.find({ userId: { $in: batch.studentIds } }).sort({ date: -1 });
  return res.json({ records });
});

// Assign task to all students in batch
router.post('/:id/tasks', adminOnly, async (req, res) => {
  const taskSchema = z.object({
    title: z.string().min(1),
    subject: z.string().optional(),
    description: z.string().optional(),
    dueDate: z.string().or(z.date()),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
  });
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed' });

  if (isInMemory()) {
    const batch = memoryStore.batches.find((b) => b._id === req.params.id);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    const created = [];
    for (const studentId of batch.studentIds || []) {
      const t = {
        _id: nextIdFor(),
        userId: studentId,
        title: parsed.data.title,
        subject: parsed.data.subject || '',
        description: parsed.data.description || '',
        dueDate: new Date(parsed.data.dueDate),
        priority: parsed.data.priority,
        status: 'todo',
        batchId: batch._id,
        createdAt: new Date(),
      };
      memoryStore.tasks.push(t);
      created.push(t);
    }
    return res.status(201).json({ tasks: created });
  }

  const Task = (await import('../models/Task.js')).default;
  const Batch = (await import('../models/Batch.js')).default;
  const batch = await Batch.findById(req.params.id);
  if (!batch) return res.status(404).json({ error: 'Batch not found' });
  const docs = batch.studentIds.map((sid) => ({
    userId: sid,
    title: parsed.data.title,
    subject: parsed.data.subject || '',
    description: parsed.data.description || '',
    dueDate: new Date(parsed.data.dueDate),
    priority: parsed.data.priority,
    status: 'todo',
  }));
  const created = await Task.insertMany(docs);
  return res.status(201).json({ tasks: created });
});

export default router;