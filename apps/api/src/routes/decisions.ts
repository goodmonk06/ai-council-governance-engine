import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { CreateDecisionSchema } from '@governance/core';
import { generateAISummary } from '../lib/ai-service';

export async function registerDecisionRoutes(fastify: FastifyInstance) {
  // GET /proposals/:id/decision
  fastify.get<{ Params: { id: string } }>('/proposals/:id/decision', async (request, reply) => {
    const { id: proposalId } = request.params;

    const decision = await prisma.decisionRecord.findUnique({
      where: { proposalId },
      include: {
        createdBy: true,
        proposal: {
          include: {
            council: true,
          },
        },
      },
    });

    if (!decision) {
      return reply.status(404).send({ error: 'Decision not found' });
    }

    return decision;
  });

  // POST /proposals/:id/decision
  fastify.post<{ Params: { id: string } }>('/proposals/:id/decision', async (request, reply) => {
    const { id: proposalId } = request.params;
    const data = CreateDecisionSchema.parse(request.body);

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
        id: data.createdByMemberId,
        councilId: proposal.councilId,
      },
    });

    if (!member) {
      return reply.status(404).send({ error: 'Member not found in this council' });
    }

    // Check if decision already exists
    const existingDecision = await prisma.decisionRecord.findUnique({
      where: { proposalId },
    });

    if (existingDecision) {
      return reply.status(409).send({ error: 'Decision already exists for this proposal' });
    }

    const decision = await prisma.decisionRecord.create({
      data: {
        ...data,
        proposalId,
      },
      include: {
        createdBy: true,
      },
    });

    return reply.status(201).send(decision);
  });

  // POST /proposals/:id/decision/ai-generate
  fastify.post<{ Params: { id: string } }>(
    '/proposals/:id/decision/ai-generate',
    async (request, reply) => {
      const { id: proposalId } = request.params;

      // Fetch proposal with all context
      const proposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
        include: {
          comments: {
            include: {
              author: true,
            },
          },
          votes: {
            include: {
              voter: true,
            },
          },
        },
      });

      if (!proposal) {
        return reply.status(404).send({ error: 'Proposal not found' });
      }

      // Generate AI summary
      const aiSummary = await generateAISummary({
        title: proposal.title,
        description: proposal.descriptionMarkdown,
        comments: proposal.comments.map(c => ({
          author: c.author.name,
          body: c.bodyMarkdown,
        })),
        votes: proposal.votes.map(v => ({
          voter: v.voter.name,
          choice: v.choice,
          weight: v.weight,
        })),
      });

      return {
        proposalId,
        aiSummary,
        message: 'AI summary generated. Use POST /proposals/:id/decision to create the decision.',
      };
    }
  );
}
