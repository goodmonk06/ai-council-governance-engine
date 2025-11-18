import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { CreateMemberSchema } from '@governance/core';

export async function registerMemberRoutes(fastify: FastifyInstance) {
  // GET /councils/:councilId/members
  fastify.get<{ Params: { councilId: string } }>(
    '/councils/:councilId/members',
    async (request, reply) => {
      const { councilId } = request.params;

      const members = await prisma.member.findMany({
        where: { councilId },
        orderBy: { createdAt: 'asc' },
      });

      return members;
    }
  );

  // POST /councils/:councilId/members
  fastify.post<{ Params: { councilId: string } }>(
    '/councils/:councilId/members',
    async (request, reply) => {
      const { councilId } = request.params;
      const data = CreateMemberSchema.parse(request.body);

      // Verify council exists
      const council = await prisma.council.findUnique({
        where: { id: councilId },
      });

      if (!council) {
        return reply.status(404).send({ error: 'Council not found' });
      }

      const member = await prisma.member.create({
        data: {
          ...data,
          councilId,
        },
      });

      return reply.status(201).send(member);
    }
  );

  // GET /members/:id
  fastify.get<{ Params: { id: string } }>('/members/:id', async (request, reply) => {
    const { id } = request.params;

    const member = await prisma.member.findUnique({
      where: { id },
      include: {
        council: true,
      },
    });

    if (!member) {
      return reply.status(404).send({ error: 'Member not found' });
    }

    return member;
  });
}
