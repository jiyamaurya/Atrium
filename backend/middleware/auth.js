import jwt from 'jsonwebtoken';
import { memoryStore, isInMemory } from '../config/db.js';

export function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET || 'dev-secret-change-me', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET || 'dev-secret-change-me');
}

export async function authRequired(req, res, next) {
  try {
    const token =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : null);

    if (!token) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const decoded = verifyToken(token);
    req.userId = decoded.sub;
    req.userRole = decoded.role;

    if (isInMemory()) {
      const user = memoryStore.users.find((u) => u._id === req.userId);
      if (!user) return res.status(401).json({ error: 'User no longer exists' });
      const { password: _p, ...safe } = user;
      req.user = safe;
    } else {
      const User = (await import('../models/User.js')).default;
      const user = await User.findById(req.userId);
      if (!user) return res.status(401).json({ error: 'User no longer exists' });
      req.user = user;
    }

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}