import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { CreateVoteSchema } from '@governance/core';

export async function registerVoteRoutes(fastify: FastifyInstance) {
  // POST /proposals/:id/votes
  fastify.post<{ Params: { id: string } }>('/proposals/:id/votes', async (request, reply) => {
    const { id: proposalId } = request.params;
    const data = CreateVoteSchema.parse(request.body);

    // Verify proposal exists and is open
    const proposal = await prisma.proposal.findUnique({
      where: { id: proposalId },
    });

    if (!proposal) {
      return reply.status(404).send({ error: 'Proposal not found' });
    }

    if (proposal.status !== 'open') {
      return reply.status(400).send({ error: 'Voting is only allowed on open proposals' });
    }

    // Verify member exists and belongs to the same council
    const member = await prisma.member.findFirst({
      where: {
        id: data.voterMemberId,
        councilId: proposal.councilId,
      },
    });

    if (!member) {
      return reply.status(404).send({ error: 'Member not found in this council' });
    }

    // Create or update vote (upsert)
    const vote = await prisma.vote.upsert({
      where: {
        proposalId_voterMemberId: {
          proposalId,
          voterMemberId: data.voterMemberId,
        },
      },
      create: {
        proposalId,
        voterMemberId: data.voterMemberId,
        choice: data.choice,
        weight: member.weight,
      },
      update: {
        choice: data.choice,
      },
      include: {
        voter: true,
      },
    });

    return reply.status(201).send(vote);
  });

  // GET /proposals/:id/votes
  fastify.get<{ Params: { id: string } }>('/proposals/:id/votes', async (request, reply) => {
    const { id: proposalId } = request.params;

    const votes = await prisma.vote.findMany({
      where: { proposalId },
      include: {
        voter: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return votes;
  });
}
