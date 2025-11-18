import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { CreateProposalSchema } from '@governance/core';

export async function registerProposalRoutes(fastify: FastifyInstance) {
  // GET /councils/:councilId/proposals
  fastify.get<{ Params: { councilId: string } }>(
    '/councils/:councilId/proposals',
    async (request, reply) => {
      const { councilId } = request.params;

      const proposals = await prisma.proposal.findMany({
        where: { councilId },
        include: {
          createdBy: true,
          _count: {
            select: {
              comments: true,
              votes: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return proposals;
    }
  );

  // POST /councils/:councilId/proposals
  fastify.post<{ Params: { councilId: string } }>(
    '/councils/:councilId/proposals',
    async (request, reply) => {
      const { councilId } = request.params;
      const data = CreateProposalSchema.parse(request.body);

      // Verify council exists
      const council = await prisma.council.findUnique({
        where: { id: councilId },
      });

      if (!council) {
        return reply.status(404).send({ error: 'Council not found' });
      }

      // Verify member exists and belongs to council
      const member = await prisma.member.findFirst({
        where: {
          id: data.createdByMemberId,
          councilId,
        },
      });

      if (!member) {
        return reply.status(404).send({ error: 'Member not found in this council' });
      }

      const proposal = await prisma.proposal.create({
        data: {
          ...data,
          councilId,
        },
        include: {
          createdBy: true,
        },
      });

      return reply.status(201).send(proposal);
    }
  );

  // GET /proposals/:id
  fastify.get<{ Params: { id: string } }>('/proposals/:id', async (request, reply) => {
    const { id } = request.params;

    const proposal = await prisma.proposal.findUnique({
      where: { id },
      include: {
        council: true,
        createdBy: true,
        comments: {
          include: {
            author: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        votes: {
          include: {
            voter: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        decision: {
          include: {
            createdBy: true,
          },
        },
      },
    });

    if (!proposal) {
      return reply.status(404).send({ error: 'Proposal not found' });
    }

    return proposal;
  });

  // POST /proposals/:id/open
  fastify.post<{ Params: { id: string } }>('/proposals/:id/open', async (request, reply) => {
    const { id } = request.params;

    const proposal = await prisma.proposal.findUnique({
      where: { id },
    });

    if (!proposal) {
      return reply.status(404).send({ error: 'Proposal not found' });
    }

    if (proposal.status !== 'draft') {
      return reply.status(400).send({ error: 'Only draft proposals can be opened' });
    }

    const updated = await prisma.proposal.update({
      where: { id },
      data: { status: 'open' },
      include: {
        createdBy: true,
      },
    });

    return updated;
  });

  // POST /proposals/:id/close
  fastify.post<{ Params: { id: string } }>('/proposals/:id/close', async (request, reply) => {
    const { id } = request.params;

    const proposal = await prisma.proposal.findUnique({
      where: { id },
    });

    if (!proposal) {
      return reply.status(404).send({ error: 'Proposal not found' });
    }

    if (proposal.status !== 'open') {
      return reply.status(400).send({ error: 'Only open proposals can be closed' });
    }

    const updated = await prisma.proposal.update({
      where: { id },
      data: { status: 'closed' },
      include: {
        createdBy: true,
      },
    });

    return updated;
  });
}
