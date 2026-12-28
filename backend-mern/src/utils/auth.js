import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.JWT_SECRET_KEY || 'super_secret_jwt_key_for_demo_only';
const REFRESH_SECRET_KEY = process.env.JWT_REFRESH_SECRET_KEY || 'super_secret_jwt_refresh_key_for_demo_only';

export const ACCESS_TOKEN_EXPIRE_MINUTES = 15;
export const REFRESH_TOKEN_EXPIRE_DAYS = 7;

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}

export function createAccessToken(payload) {
  return jwt.sign(payload, SECRET_KEY, {
    expiresIn: `${ACCESS_TOKEN_EXPIRE_MINUTES}m`,
  });
}

export function createRefreshToken(payload) {
  return jwt.sign(payload, REFRESH_SECRET_KEY, {
    expiresIn: `${REFRESH_TOKEN_EXPIRE_DAYS}d`,
  });
}

export function decodeToken(token, isRefresh = false) {
  const secret = isRefresh ? REFRESH_SECRET_KEY : SECRET_KEY;
  return jwt.verify(token, secret);
}
