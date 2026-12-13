import type { FastifyInstance } from 'fastify';

interface HealthResponse {
  status: 'ok';
  timestamp: string;
}

/**
 * Registers the health check route under `/api/health`.
 */
export async function healthRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get('/api/health', async (): Promise<HealthResponse> => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  });
}
