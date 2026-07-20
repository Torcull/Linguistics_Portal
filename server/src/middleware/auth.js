import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const ROLE_RANK = { registered: 0, verified: 1, admin: 2 };

export async function attachUser(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-passwordHash');
    if (user) req.user = user;
  } catch {
    // invalid/expired token — proceed as anonymous
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  next();
}

export function requireRole(minRole) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required' });
    if ((ROLE_RANK[req.user.role] ?? -1) < ROLE_RANK[minRole]) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

// Filters a Mongo query so anonymous/registered users never see `hidden` records,
// and `restricted` records require at least `verified`.
export function visibilityFilter(req) {
  if (req.user?.role === 'admin') return {};
  if (req.user && ROLE_RANK[req.user.role] >= ROLE_RANK.verified) {
    return { visibility: { $ne: 'hidden' } };
  }
  return { visibility: 'public' };
}
