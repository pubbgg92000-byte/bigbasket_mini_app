import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import env from '@fastify/env';
import { authRoutes } from './routes/auth';
import { proxyRoutes } from './routes/proxy';

const envSchema = {
  type: 'object',
  properties: {
    PORT: { type: 'string', default: '4000' },
    FRONTEND_URL: { type: 'string', default: 'http://localhost:5173' },
    TELEGRAM_BOT_TOKEN: { type: 'string', default: '' },
    JWT_SECRET: { type: 'string', default: 'dev-only-change-me' },
    SESSION_DB_PATH: { type: 'string', default: './sessions.db' },
    MOCK_OTP: { type: 'string', default: '123456' },
    AUTHORIZED_API_BASE_URL: { type: 'string', default: '' }
  }
} as const;

export async function buildServer() {
  const app = Fastify({ logger: true });
  await app.register(env, { schema: envSchema, dotenv: true });
  await app.register(cors, { origin: process.env.FRONTEND_URL ?? true });
  await app.register(authRoutes);
  await app.register(proxyRoutes);
  app.setErrorHandler((error, _req, reply) => {
    const message = error instanceof Error ? error.message : 'Internal server error';
    const status = message.includes('not implemented') || message.includes('not enabled') ? 404 : 500;
    reply.code(status).send({ message });
  });
  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = await buildServer();
  const port = Number(process.env.PORT ?? 4000);
  app.listen({ port, host: '0.0.0.0' }).catch((error: unknown) => { app.log.error(error); process.exit(1); });
}

