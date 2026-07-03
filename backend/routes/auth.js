import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { memoryStore, isInMemory } from '../config/db.js';
import { signToken, authRequired } from '../middleware/auth.js';
import {
  detectRoleFromId,
  STUDENT_ID_REGEX,
  TEACHER_ID_REGEX,
  validateStudentPassword,
  validateTeacherPassword,
} from '../utils/validation.js';

const router = express.Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  studentId: z.string().min(2),
  password: z.string().min(6),
  role: z.enum(['student', 'admin']).default('student'),
  branch: z.string().optional(),
  year: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Pre-seeded minimum (one demo student + one demo teacher) when DISABLE_SEED !== 'true'
async function ensureMinimumAccounts() {
  if (isInMemory()) {
    const hasStudent = memoryStore.users.some((u) => u.role === 'student');
    const hasAdmin = memoryStore.users.some((u) => u.role === 'admin');
    if (!hasStudent) {
      const { nextIdFor } = await import('../utils/inMemoryStore.js');
      memoryStore.users.push({
        _id: nextIdFor(),
        name: 'Demo Student',
        email: 'student@atrium.app',
        password: bcrypt.hashSync('student123', 10),
        studentId: 'CS-2024-0001',
        role: 'student',
        branch: 'Computer Science',
        year: '2nd Year',
        phone: '',
        avatar: '',
        createdAt: new Date(),
      });
    }
    if (!hasAdmin) {
      const { nextIdFor } = await import('../utils/inMemoryStore.js');
      memoryStore.users.push({
        _id: nextIdFor(),
        name: 'Demo Faculty',
        email: 'faculty@atrium.app',
        password: bcrypt.hashSync('Faculty@2026', 10),
        studentId: 'T0001',
        role: 'admin',
        branch: 'Computer Science',
        year: 'Faculty',
        phone: '',
        avatar: '',
        createdAt: new Date(),
      });
    }
  }
}
ensureMinimumAccounts().catch(() => {});

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
  }
  const { name, email, studentId, password, role: providedRole, branch, year } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  // Auto-detect role from studentId format
  const detectedRole = detectRoleFromId(studentId);
  if (!detectedRole) {
    return res.status(400).json({
      error: `Invalid ID format. Students use BRANCH-YEAR-#### (e.g., CS-2024-0001). Faculty use T#### (e.g., T0001).`,
    });
  }

  // Provided role must match detected role (or be missing for auto-detect)
  const role = providedRole || detectedRole;
  if (role !== detectedRole) {
    return res.status(400).json({
      error: `This ID format is for ${detectedRole}s. Please use the matching account type.`,
    });
  }

  // Role-specific password validation
  const pwError = role === 'admin' ? validateTeacherPassword(password) : validateStudentPassword(password);
  if (pwError) return res.status(400).json({ error: pwError });

  if (isInMemory()) {
    if (memoryStore.users.some((u) => u.email === normalizedEmail)) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    if (memoryStore.users.some((u) => u.studentId === studentId)) {
      return res.status(409).json({ error: 'This ID is already registered' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const { nextIdFor } = await import('../utils/inMemoryStore.js');
    const user = {
      _id: nextIdFor(),
      name,
      email: normalizedEmail,
      password: hashed,
      studentId,
      role,
      branch: branch || '',
      year: year || '',
      phone: '',
      avatar: '',
      createdAt: new Date(),
    };
    memoryStore.users.push(user);
    const token = signToken({ sub: user._id, role: user.role, email: user.email });
    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    const { password: _omit, ...safe } = user;
    return res.status(201).json({ user: safe, token });
  }

  const User = (await import('../models/User.js')).default;
  const exists = await User.findOne({ $or: [{ email: normalizedEmail }, { studentId }] });
  if (exists) return res.status(409).json({ error: 'Email or ID already registered' });
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashed,
    studentId,
    role,
    branch: branch || '',
    year: year || '',
  });
  const token = signToken({ sub: user._id, role: user.role, email: user.email });
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return res.status(201).json({ user, token });
});

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
  }
  const { email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  let user;
  if (isInMemory()) {
    user = memoryStore.users.find((u) => u.email === normalizedEmail);
  } else {
    const User = (await import('../models/User.js')).default;
    user = await User.findOne({ email: normalizedEmail });
  }

  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = signToken({ sub: user._id, role: user.role, email: user.email });
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  const { password: _omit, ...safe } = user;
  return res.json({ user: safe, token });
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  return res.json({ ok: true });
});

router.get('/me', authRequired, (req, res) => {
  return res.json({ user: req.user });
});

// Public endpoint: returns the expected ID formats (used by signup page)
router.get('/id-rules', (req, res) => {
  return res.json({
    studentIdPattern: STUDENT_ID_REGEX.source,
    teacherIdPattern: TEACHER_ID_REGEX.source,
    studentPasswordRule: 'Minimum 6 characters',
    teacherPasswordRule: 'Minimum 8 characters with at least 1 number and 1 special character',
  });
});

export default router;