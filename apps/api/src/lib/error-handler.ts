import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Zod validation errors
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: 'Validation Error',
      details: error.errors,
    });
  }

  // Prisma errors
  if (error.message.includes('Unique constraint')) {
    return reply.status(409).send({
      error: 'Conflict',
      message: 'Resource already exists',
    });
  }

  if (error.message.includes('Record to update not found')) {
    return reply.status(404).send({
      error: 'Not Found',
      message: 'Resource not found',
    });
  }

  // Default error
  request.log.error(error);
  return reply.status(error.statusCode || 500).send({
    error: error.name || 'Internal Server Error',
    message: error.message || 'An unexpected error occurred',
  });
}
