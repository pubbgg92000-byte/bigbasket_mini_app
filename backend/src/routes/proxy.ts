import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { proxyRequest } from '../lib/proxy-client';
import { sessionManager } from '../lib/session-manager';
import type { ProxyMethod } from '../lib/types';

const bodySchema = z.unknown();

function getToken(req: FastifyRequest): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length);
}

export async function proxyRoutes(app: FastifyInstance) {
  app.all('/proxy/*', async (req, reply) => {
    const token = getToken(req);
    const session = token ? sessionManager.getByToken(token) : null;
    if (!session) return reply.code(401).send({ message: 'Unauthorized' });

    const path = '/mock/' + ((req.params as { '*': string })['*'] ?? '');
    const body = bodySchema.parse(req.body);
    const query = req.query as Record<string, string | undefined>;
    const data = await proxyRequest({ session, method: req.method as ProxyMethod, path, query, body });
    if (data === null) return reply.code(404).send({ message: 'Not found' });
    return data;
  });
}

