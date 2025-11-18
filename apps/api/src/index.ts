import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { prisma } from './lib/prisma';
import { registerCouncilRoutes } from './routes/councils';
import { registerMemberRoutes } from './routes/members';
import { registerProposalRoutes } from './routes/proposals';
import { registerCommentRoutes } from './routes/comments';
import { registerVoteRoutes } from './routes/votes';
import { registerDecisionRoutes } from './routes/decisions';
import { errorHandler } from './lib/error-handler';

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';

const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
  },
});

async function start() {
  try {
    // Register CORS
    await fastify.register(cors, {
      origin: process.env.CORS_ORIGIN || '*',
    });

    // Health check
    fastify.get('/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

    // Register routes
    await registerCouncilRoutes(fastify);
    await registerMemberRoutes(fastify);
    await registerProposalRoutes(fastify);
    await registerCommentRoutes(fastify);
    await registerVoteRoutes(fastify);
    await registerDecisionRoutes(fastify);

    // Error handler
    fastify.setErrorHandler(errorHandler);

    // Start server
    await fastify.listen({ port: PORT, host: HOST });
    console.log(`🚀 API server ready at http://${HOST}:${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

// Graceful shutdown
const signals = ['SIGINT', 'SIGTERM'];
signals.forEach(signal => {
  process.on(signal, async () => {
    console.log(`Received ${signal}, closing server...`);
    await fastify.close();
    await prisma.$disconnect();
    process.exit(0);
  });
});

start();
