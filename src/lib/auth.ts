/**
 * Authentication Utilities
 * 
 * JWT token signing/verification and bcrypt password hashing.
 */

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// JWT secret — falls back to a dev default if not set
const JWT_SECRET = process.env.JWT_SECRET || "health-chatbot-dev-secret-CHANGE-ME";

// Token expiry: 24 hours
const TOKEN_EXPIRY = "24h";

// Bcrypt salt rounds
const SALT_ROUNDS = 10;

export interface TokenPayload {
  userId: string;
  email: string;
  role: "admin" | "user";
}

/**
 * Hash a plaintext password using bcrypt.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verify a plaintext password against a bcrypt hash.
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Sign a JWT token with the given payload.
 */
export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

/**
 * Verify and decode a JWT token.
 * Returns null if the token is invalid or expired.
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return decoded;
  } catch {
    return null;
  }
}
