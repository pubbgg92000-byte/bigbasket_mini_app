import { randomUUID } from 'node:crypto';
import Database from 'better-sqlite3';
import jwt from 'jsonwebtoken';
import { generateNewDeviceProfile } from './device-simulator';
import type { DeviceProfile, Session } from './types';

const dbPath = process.env.SESSION_DB_PATH ?? './sessions.db';
const jwtSecret = process.env.JWT_SECRET ?? 'dev-only-change-me';
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    telegram_user_id TEXT NOT NULL,
    phone TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    device_profile TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
`);

type Row = {
  id: string;
  telegram_user_id: string;
  phone: string;
  token: string;
  device_profile: string;
  created_at: string;
};

function toSession(row: Row): Session {
  return {
    id: row.id,
    telegramUserId: row.telegram_user_id,
    phone: row.phone,
    token: row.token,
    deviceProfile: JSON.parse(row.device_profile) as DeviceProfile,
    createdAt: row.created_at
  };
}

export const sessionManager = {
  create(input: { telegramUserId: string; phone: string }): Session {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const deviceProfile = generateNewDeviceProfile();
    const token = jwt.sign({ sid: id, sub: input.telegramUserId }, jwtSecret, { expiresIn: '7d' });
    db.prepare('INSERT INTO sessions (id, telegram_user_id, phone, token, device_profile, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, input.telegramUserId, input.phone, token, JSON.stringify(deviceProfile), createdAt);
    return { id, telegramUserId: input.telegramUserId, phone: input.phone, token, deviceProfile, createdAt };
  },

  getByToken(token: string): Session | null {
    try {
      jwt.verify(token, jwtSecret);
    } catch {
      return null;
    }
    const row = db.prepare('SELECT * FROM sessions WHERE token = ?').get(token) as Row | undefined;
    return row ? toSession(row) : null;
  },

  refresh(token: string): Session | null {
    const session = this.getByToken(token);
    if (!session) return null;
    const nextToken = jwt.sign({ sid: session.id, sub: session.telegramUserId }, jwtSecret, { expiresIn: '7d' });
    db.prepare('UPDATE sessions SET token = ? WHERE id = ?').run(nextToken, session.id);
    return { ...session, token: nextToken };
  },

  close(): void {
    db.close();
  }
};
