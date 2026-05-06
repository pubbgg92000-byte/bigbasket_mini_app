import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { sessionManager } from '../lib/session-manager';
import { validateTelegramInitData } from '../lib/telegram-init-data';

const phoneSchema = z.object({ phone: z.string().min(8).max(16), initData: z.string().optional() });
const otpSchema = z.object({ phone: z.string().min(8).max(16), otp: z.string().length(6), telegramUserId: z.string().min(1), initData: z.string().optional() });

function getToken(header?: string): string | null {
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length);
}

function validateInitDataIfPresent(initData?: string): boolean {
  if (!initData) return true;
  return validateTelegramInitData(initData, process.env.TELEGRAM_BOT_TOKEN ?? '');
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/phone', async (req, reply) => {
    const parsed = phoneSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ message: 'Invalid phone request', issues: parsed.error.flatten() });
    if (!validateInitDataIfPresent(parsed.data.initData)) return reply.code(401).send({ message: 'Invalid Telegram initData' });
    return { status: 'otp_sent' };
  });

  app.post('/auth/otp', async (req, reply) => {
    const parsed = otpSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ message: 'Invalid OTP request', issues: parsed.error.flatten() });
    if (!validateInitDataIfPresent(parsed.data.initData)) return reply.code(401).send({ message: 'Invalid Telegram initData' });
    if (parsed.data.otp !== (process.env.MOCK_OTP ?? '123456')) return reply.code(401).send({ message: 'Invalid OTP' });
    const session = sessionManager.create({ phone: parsed.data.phone, telegramUserId: parsed.data.telegramUserId });
    return { token: session.token, sessionId: session.id, createdAt: session.createdAt };
  });

  app.post('/auth/refresh', async (req, reply) => {
    const token = getToken(req.headers.authorization);
    const session = token ? sessionManager.refresh(token) : null;
    if (!session) return reply.code(401).send({ message: 'Session expired' });
    return { token: session.token, sessionId: session.id, createdAt: session.createdAt };
  });

  app.post('/telegram/validate', async (req, reply) => {
    const parsed = z.object({ initData: z.string().min(1) }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ message: 'Invalid Telegram validation request' });
    return { ok: validateTelegramInitData(parsed.data.initData, process.env.TELEGRAM_BOT_TOKEN ?? '') };
  });
}
