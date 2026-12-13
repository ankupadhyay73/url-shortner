import type { FastifyInstance } from 'fastify';
import { incrementClicksAndGetLink } from '../db.js';

interface RedirectParams {
  code: string;
}

interface NotFoundResponse {
  error: string;
}

/**
 * Registers the root redirect route `GET /:code`.
 */
export async function redirectRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get<{ Params: RedirectParams; Reply: NotFoundResponse }>(
    '/:code',
    async (request, reply) => {
      const { code } = request.params;
      const link = incrementClicksAndGetLink(code);

      if (!link) {
        return reply.code(404).send({ error: 'Short link not found.' });
      }

      return reply.redirect(link.original_url, 302);
    },
  );
}
