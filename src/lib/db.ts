/**
 * Database Module
 * 
 * Uses better-sqlite3 for user storage with a JSON file fallback
 * if the native module fails to load (common on some Windows setups).
 * 
 * Pre-seeds admin and demo users on first initialization.
 */

import path from "path";
import { hashPassword } from "./auth";

// ────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: "admin" | "user";
  createdAt: string;
}

// ────────────────────────────────────────────────────
// SQLite Implementation
// ────────────────────────────────────────────────────

let db: any = null;
let useSQLite = false;

// In-memory fallback store
let memoryUsers: User[] = [];
let fallbackInitialized = false;

function getDbPath(): string {
  return path.join(process.cwd(), "data", "health.db");
}

async function initSQLite(): Promise<boolean> {
  try {
    // Dynamic import to handle missing native module gracefully
    const Database = (await import("better-sqlite3")).default;
    db = new Database(getDbPath());

    // Enable WAL mode for better performance
    db.pragma("journal_mode = WAL");

    // Create users table
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        passwordHash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        createdAt TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    // Check if users already seeded
    const count = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };

    if (count.cnt === 0) {
      await seedUsers();
    }

    useSQLite = true;
    console.log("✅ Database: Using SQLite (better-sqlite3)");
    return true;
  } catch (err) {
    console.warn("⚠️  SQLite (better-sqlite3) not available, using in-memory fallback.");
    console.warn("   To fix: npm rebuild better-sqlite3 or install build tools.");
    return false;
  }
}

// ────────────────────────────────────────────────────
// Seeding
// ────────────────────────────────────────────────────

async function seedUsers(): Promise<void> {
  const adminHash = await hashPassword("admin123");
  const userHash = await hashPassword("user123");

  const adminUser: User = {
    id: "admin-001",
    email: "admin@health.org",
    passwordHash: adminHash,
    role: "admin",
    createdAt: new Date().toISOString(),
  };

  const demoUser: User = {
    id: "user-001",
    email: "user@health.org",
    passwordHash: userHash,
    role: "user",
    createdAt: new Date().toISOString(),
  };

  if (useSQLite && db) {
    const stmt = db.prepare(
      "INSERT OR IGNORE INTO users (id, email, passwordHash, role, createdAt) VALUES (?, ?, ?, ?, ?)"
    );
    stmt.run(adminUser.id, adminUser.email, adminUser.passwordHash, adminUser.role, adminUser.createdAt);
    stmt.run(demoUser.id, demoUser.email, demoUser.passwordHash, demoUser.role, demoUser.createdAt);
  } else {
    memoryUsers = [adminUser, demoUser];
  }

  console.log("   Seeded users: admin@health.org (admin), user@health.org (user)");
}

// ────────────────────────────────────────────────────
// Initialization
// ────────────────────────────────────────────────────

let initPromise: Promise<void> | null = null;

async function ensureInitialized(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const sqliteOk = await initSQLite();
    if (!sqliteOk && !fallbackInitialized) {
      await seedUsers();
      fallbackInitialized = true;
      console.log("✅ Database: Using in-memory fallback");
    }
  })();

  return initPromise;
}

// ────────────────────────────────────────────────────
// Public API
// ────────────────────────────────────────────────────

/**
 * Find a user by email address.
 */
export async function findUserByEmail(email: string): Promise<User | null> {
  await ensureInitialized();

  if (useSQLite && db) {
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as User | undefined;
    return row || null;
  }

  return memoryUsers.find((u) => u.email === email) || null;
}

/**
 * Find a user by ID.
 */
export async function findUserById(id: string): Promise<User | null> {
  await ensureInitialized();

  if (useSQLite && db) {
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;
    return row || null;
  }

  return memoryUsers.find((u) => u.id === id) || null;
}
