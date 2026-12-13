import type { FastifyInstance } from 'fastify';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { getAllLinks, insertLink, type LinkRecord } from '../db.js';

const SHORT_CODE_LENGTH = 6;
const MAX_INSERT_ATTEMPTS = 5;
const ALIAS_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;
const RESERVED_ALIASES = new Set([
  'api',
  'health',
  'links',
  'admin',
  'login',
  'logout',
  'favicon.ico',
  'robots.txt',
]);

const optionalAliasSchema = z
  .string()
  .trim()
  .transform((value) => (value.length === 0 ? undefined : value))
  .pipe(
    z
      .string()
      .regex(
        ALIAS_PATTERN,
        'Custom alias must be 3–32 characters using only letters, numbers, hyphens, or underscores.',
      )
      .refine(
        (value) => !RESERVED_ALIASES.has(value.toLowerCase()),
        'That alias is reserved. Please choose another.',
      )
      .optional(),
  )
  .optional();

const createLinkSchema = z.object({
  url: z
    .string()
    .trim()
    .pipe(
      z.url({
        protocol: /^https?$/,
        error: 'Please provide a valid http:// or https:// URL.',
      }),
    ),
  alias: optionalAliasSchema,
});

interface ErrorResponse {
  error: string;
}

function isUniqueConstraintError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return false;
  }
  const code = (error as { code?: unknown }).code;
  return code === 'SQLITE_CONSTRAINT_UNIQUE';
}

function createShortLinkWithRetry(originalUrl: string): LinkRecord {
  for (let attempt = 0; attempt < MAX_INSERT_ATTEMPTS; attempt += 1) {
    const shortCode = nanoid(SHORT_CODE_LENGTH);
    try {
      return insertLink(shortCode, originalUrl);
    } catch (error) {
      if (isUniqueConstraintError(error) && attempt < MAX_INSERT_ATTEMPTS - 1) {
        continue;
      }
      throw error;
    }
  }
  throw new Error('Failed to generate a unique short code');
}

/**
 * Registers link management routes under `/api/links`.
 */
export async function linksRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.post<{ Reply: LinkRecord | ErrorResponse }>(
    '/api/links',
    {
      config: {
        rateLimit: {
          max: 10,
          timeWindow: '1 minute',
        },
      },
    },
    async (request, reply) => {
      const parsed = createLinkSchema.safeParse(request.body);
      if (!parsed.success) {
        const message =
          parsed.error.issues[0]?.message ?? 'Invalid request payload.';
        return reply.code(400).send({ error: message });
      }

      const { url, alias } = parsed.data;

      if (alias) {
        try {
          const created = insertLink(alias, url);
          return reply.code(201).send(created);
        } catch (error) {
          if (isUniqueConstraintError(error)) {
            return reply.code(409).send({
              error: 'That custom alias is already in use. Please choose another.',
            });
          }
          throw error;
        }
      }

      const created = createShortLinkWithRetry(url);
      return reply.code(201).send(created);
    },
  );

  fastify.get<{ Reply: LinkRecord[] }>('/api/links', async () => {
    return getAllLinks();
  });
}
