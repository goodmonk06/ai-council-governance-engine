import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { CreateCommentSchema } from '@governance/core';

export async function registerCommentRoutes(fastify: FastifyInstance) {
  // POST /proposals/:id/comments
  fastify.post<{ Params: { id: string } }>(
    '/proposals/:id/comments',
    async (request, reply) => {
      const { id: proposalId } = request.params;
      const data = CreateCommentSchema.parse(request.body);

      // Verify proposal exists
      const proposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
      });

      if (!proposal) {
        return reply.status(404).send({ error: 'Proposal not found' });
      }

      // Verify member exists and belongs to the same council
      const member = await prisma.member.findFirst({
        where: {
          id: data.authorMemberId,
          councilId: proposal.councilId,
        },
      });

      if (!member) {
        return reply.status(404).send({ error: 'Member not found in this council' });
      }

      const comment = await prisma.proposalComment.create({
        data: {
          ...data,
          proposalId,
        },
        include: {
          author: true,
        },
      });

      return reply.status(201).send(comment);
    }
  );

  // GET /proposals/:id/comments
  fastify.get<{ Params: { id: string } }>('/proposals/:id/comments', async (request, reply) => {
    const { id: proposalId } = request.params;

    const comments = await prisma.proposalComment.findMany({
      where: { proposalId },
      include: {
        author: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return comments;
  });
}
