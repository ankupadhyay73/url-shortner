import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { closeDb, initDb } from './db.js';
import { healthRoutes } from './routes/health.js';
import { linksRoutes } from './routes/links.js';
import { redirectRoutes } from './routes/redirect.js';

const PORT = 4000;
const HOST = '0.0.0.0';
const FRONTEND_ORIGIN = 'http://localhost:3000';

async function buildServer() {
  initDb();

  const fastify = Fastify({ logger: true });

  await fastify.register(cors, {
    origin: FRONTEND_ORIGIN,
  });

  await fastify.register(rateLimit, {
    global: false,
    errorResponseBuilder: (_request, context) => ({
      statusCode: 429,
      error: `Rate limit exceeded. Try again in ${context.after}.`,
    }),
  });

  await fastify.register(healthRoutes);
  await fastify.register(linksRoutes);
  await fastify.register(redirectRoutes);

  fastify.addHook('onClose', async () => {
    closeDb();
  });

  return fastify;
}

async function start(): Promise<void> {
  const fastify = await buildServer();

  try {
    await fastify.listen({ port: PORT, host: HOST });
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
}

void start();
