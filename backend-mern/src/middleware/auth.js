import User from '../models/User.js';
import { decodeToken } from '../utils/auth.js';

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.access_token;
    if (!token) {
      return res.status(401).json({ detail: 'Not authenticated' });
    }

    let payload;
    try {
      payload = decodeToken(token);
    } catch (err) {
      const detail = err.name === 'TokenExpiredError'
        ? 'Token has expired'
        : 'Could not validate credentials';
      return res.status(401).json({ detail });
    }

    if (!payload?.sub) {
      return res.status(401).json({ detail: 'Invalid credentials' });
    }

    const user = await User.findOne({ username: payload.sub }).lean();
    if (!user) {
      return res.status(401).json({ detail: 'User not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireCitizen(req, res, next) {
  if (req.user?.role !== 'Citizen') {
    return res.status(403).json({ detail: 'Not enough permissions' });
  }
  next();
}

export function requireOfficer(req, res, next) {
  const officerRoles = [
    'Revenue Officer',
    'Surveyor',
    'Registrar',
    'Sub-Registrar',
    'Municipality Officer',
    'System Admin',
  ];
  if (!officerRoles.includes(req.user?.role)) {
    return res.status(403).json({ detail: 'Not enough permissions' });
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'System Admin') {
    return res.status(403).json({ detail: 'Not enough permissions' });
  }
  next();
}
