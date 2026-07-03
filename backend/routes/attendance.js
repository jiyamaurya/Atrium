import express from 'express';
import { z } from 'zod';
import { memoryStore, isInMemory } from '../config/db.js';
import { authRequired } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminOnly.js';

const router = express.Router();
router.use(authRequired);

const attendanceSchema = z.object({
  subject: z.string().min(1),
  date: z.string().or(z.date()),
  status: z.enum(['present', 'absent']),
  userId: z.string().optional(),
});

router.get('/', async (req, res) => {
  if (isInMemory()) {
    return res.json({ attendance: memoryStore.attendance.filter((a) => a.userId === req.userId) });
  }
  const Attendance = (await import('../models/Attendance.js')).default;
  const records = await Attendance.find({ userId: req.userId });
  return res.json({ attendance: records });
});

router.post('/', async (req, res) => {
  const parsed = attendanceSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
  const { subject, date, status, userId } = parsed.data;
  const targetUserId = (req.userRole === 'admin' && userId) ? userId : req.userId;

  if (isInMemory()) {
    const { nextIdFor } = await import('../utils/inMemoryStore.js');
    const record = {
      _id: nextIdFor(),
      userId: targetUserId,
      subject,
      date: new Date(date),
      status,
      createdAt: new Date(),
    };
    memoryStore.attendance.push(record);
    return res.status(201).json({ record });
  }
  const Attendance = (await import('../models/Attendance.js')).default;
  const record = await Attendance.create({ userId: targetUserId, subject, date: new Date(date), status });
  return res.status(201).json({ record });
});

router.put('/:id', adminOnly, async (req, res) => {
  const parsed = z.object({ status: z.enum(['present', 'absent']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed' });

  if (isInMemory()) {
    const idx = memoryStore.attendance.findIndex((a) => a._id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Record not found' });
    memoryStore.attendance[idx].status = parsed.data.status;
    return res.json({ record: memoryStore.attendance[idx] });
  }
  const Attendance = (await import('../models/Attendance.js')).default;
  const record = await Attendance.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
  if (!record) return res.status(404).json({ error: 'Record not found' });
  return res.json({ record });
});

router.get('/reports', async (req, res) => {
  try {
    const store = (await import('../utils/inMemoryStore.js')).default;
    const myBatches = store.batches.filter((b) =>
      (b.adminIds || []).includes(req.user._id) ||
      (b.teacherIds || []).includes(req.user._id)
    );

    const reports = myBatches.map((batch) => {
      const studentIds = batch.studentIds || [];
      const allDateSubjectPairs = new Set();
      for (const a of store.attendance) allDateSubjectPairs.add(`${a.date}|${a.subject}`);
      const totalClasses = allDateSubjectPairs.size;

      const students = studentIds.map((sid) => {
        const student = store.users.find((u) => u._id === sid);
        const records = store.attendance.filter((a) => a.userId === sid);
        const present = records.filter((r) => r.status === 'present').length;
        const absent = records.filter((r) => r.status === 'absent').length;
        const leave = records.filter((r) => r.status === 'leave').length;
        const total = records.length;
        const pct = total ? Math.round((present / total) * 100) : 0;
        return {
          studentId: sid,
          studentName: student ? student.fullName : 'Unknown',
          studentEmail: student ? student.email : '',
          studentCollegeId: student ? student.studentId : null,
          total, present, absent, leave, pct,
        };
      });

      const withRecords = students.filter((s) => s.total > 0);
      const averagePct = withRecords.length
        ? Math.round(withRecords.reduce((a, s) => a + s.pct, 0) / withRecords.length)
        : 0;

      return {
        _id: batch._id,
        name: batch.name,
        branch: batch.branch,
        branchName: batch.branchName,
        section: batch.section,
        enrollmentYear: batch.enrollmentYear,
        totalClasses, averagePct, students,
      };
    });

    res.json({ reports });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});
export default router;