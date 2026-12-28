import express from 'express';
import User from '../models/User.js';
import Parcel from '../models/Parcel.js';
import {
  verifyPassword,
  createAccessToken,
  createRefreshToken,
  ACCESS_TOKEN_EXPIRE_MINUTES,
  REFRESH_TOKEN_EXPIRE_DAYS,
} from '../utils/auth.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { username, ulpin, password } = req.body || {};
    let user = null;

    if (ulpin) {
      const parcel = await Parcel.findOne({ ulpin }).lean();
      if (parcel?.linked_citizen_reference) {
        user = await User.findOne({
          $or: [
            { username: parcel.linked_citizen_reference },
            { citizen_reference: parcel.linked_citizen_reference },
          ],
        }).lean();
      }
    } else if (username) {
      user = await User.findOne({ username }).lean();
    }

    if (!user || !password || !(await verifyPassword(password, user.hashed_password))) {
      return res.status(401).json({
        detail: 'Incorrect login credentials or ULPIN not found',
      });
    }

    const accessToken = createAccessToken({ sub: user.username, role: user.role });
    const refreshToken = createRefreshToken({ sub: user.username });
    const isSecure = process.env.ENV === 'production';
    const sameSitePolicy = isSecure ? 'none' : 'lax';

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: isSecure,
      sameSite: sameSitePolicy,
      maxAge: ACCESS_TOKEN_EXPIRE_MINUTES * 60 * 1000,
    });

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: isSecure,
      sameSite: sameSitePolicy,
      path: '/api/v1/auth/refresh',
      maxAge: REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
    });

    return res.json({ message: 'Successfully logged in', role: user.role });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  const isSecure = process.env.ENV === 'production';
  const sameSitePolicy = isSecure ? 'none' : 'lax';
  res.clearCookie('access_token', { httpOnly: true, secure: isSecure, sameSite: sameSitePolicy });
  res.clearCookie('refresh_token', {
    httpOnly: true,
    secure: isSecure,
    sameSite: sameSitePolicy,
    path: '/api/v1/auth/refresh',
  });
  res.json({ message: 'Successfully logged out' });
});

router.get('/me', requireAuth, (req, res) => {
  const { id, username, role, citizen_reference, officer_reference, jurisdiction_code } = req.user;
  res.json({ id, username, role, citizen_reference, officer_reference, jurisdiction_code });
});

export default router;
