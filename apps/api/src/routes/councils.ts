import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { CreateCouncilSchema } from '@governance/core';

export async function registerCouncilRoutes(fastify: FastifyInstance) {
  // GET /councils
  fastify.get('/councils', async (request, reply) => {
    const councils = await prisma.council.findMany({
      include: {
        _count: {
          select: {
            members: true,
            proposals: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return councils;
  });

  // POST /councils
  fastify.post('/councils', async (request, reply) => {
    const data = CreateCouncilSchema.parse(request.body);

    const council = await prisma.council.create({
      data,
    });

    return reply.status(201).send(council);
  });

  // GET /councils/:slug
  fastify.get<{ Params: { slug: string } }>('/councils/:slug', async (request, reply) => {
    const { slug } = request.params;

    const council = await prisma.council.findUnique({
      where: { slug },
      include: {
        members: {
          orderBy: { createdAt: 'asc' },
        },
        proposals: {
          orderBy: { createdAt: 'desc' },
          include: {
            createdBy: true,
            _count: {
              select: {
                comments: true,
                votes: true,
              },
            },
          },
        },
      },
    });

    if (!council) {
      return reply.status(404).send({ error: 'Council not found' });
    }

    return council;
  });
}
