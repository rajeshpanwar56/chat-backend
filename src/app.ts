import cors from 'cors';
import express, { Request, Response } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { logger } from './config/logger';
import { apiRateLimiter } from './common/middleware/rateLimit.middleware';
import { errorHandler } from './common/middleware/errorHandler';
import { notFoundMiddleware } from './common/middleware/notFound.middleware';
import authRoutes from './modules/auth/auth.routes';
import chatRoutes from './modules/chats/chat.routes';
import messageRoutes from './modules/messages/message.routes';
import receiptRoutes from './modules/receipts/receipt.routes';
import userRoutes from './modules/users/user.routes';

const openApi = {
  openapi: '3.0.3',
  info: {
    title: 'Production Chat Backend API',
    version: '1.0.0',
    description: 'JWT-authenticated chat API with PostgreSQL and Firebase Firestore.',
  },
  servers: [{ url: '/api/v1' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 100, example: 'Test User' },
          email: { type: 'string', format: 'email', example: 'test@example.com' },
          password: { type: 'string', format: 'password', minLength: 8, maxLength: 72, example: 'Password123!' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'test@example.com' },
          password: { type: 'string', format: 'password', example: 'Password123!' },
        },
      },
      CreateChatRequest: {
        type: 'object',
        required: ['userAId', 'userBId'],
        properties: {
          userAId: { type: 'string', format: 'uuid', example: '4e9b6a9e-1e5e-4e77-9bf2-1d6f4dc0c5a1' },
          userBId: { type: 'string', format: 'uuid', example: 'ad4d45d4-7ed7-4c1c-a2a4-ecdd9e13f2d2' },
        },
      },
      SendMessageRequest: {
        type: 'object',
        required: ['text'],
        properties: {
          text: { type: 'string', minLength: 1, maxLength: 4000, example: 'Hello, how are you?' },
        },
      },
      ReadMessageRequest: {
        type: 'object',
        properties: {
          userId: { type: 'string', format: 'uuid', description: 'Optional; ignored. The authenticated user ID is used.' },
        },
      },
      LastSeenRequest: {
        type: 'object',
        required: ['messageId'],
        properties: {
          messageId: { type: 'string', minLength: 1, example: 'firestore-message-id' },
        },
      },
      EditMessageRequest: {
        type: 'object',
        required: ['text'],
        properties: {
          text: { type: 'string', minLength: 1, maxLength: 4000, example: 'Updated message text' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validation failed' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'password' },
                message: { type: 'string', example: 'Password must be at least 8 characters' },
              },
            },
          },
        },
      },
      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string' },
          data: { type: 'object', additionalProperties: true },
          meta: { type: 'object', additionalProperties: true },
        },
      },
    },
    parameters: {
      ChatId: {
        name: 'chatId',
        in: 'path',
        required: true,
        schema: { type: 'string', format: 'uuid' },
        description: 'Chat UUID',
      },
      MessageId: {
        name: 'messageId',
        in: 'path',
        required: true,
        schema: { type: 'string', minLength: 1, maxLength: 128 },
        description: 'Firestore message document ID',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a user',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: {
          201: { description: 'Registered', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessResponse' } } } },
          422: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Email already registered' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: {
          200: { description: 'Authenticated', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessResponse' } } } },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/chat/create': {
      post: {
        tags: ['Chats'],
        summary: 'Create or get a one-to-one chat',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateChatRequest' } } },
        },
        responses: { 201: { description: 'Chat created or retrieved' }, 403: { description: 'Unauthorized participant' } },
      },
    },
    '/chat/{chatId}': {
      delete: {
        tags: ['Chats'],
        summary: 'Permanently delete a chat for all participants',
        description: 'Deletes the chat, all member records, Firestore messages, read receipts, and last-seen documents. The caller must be an active chat member.',
        parameters: [{ $ref: '#/components/parameters/ChatId' }],
        responses: {
          200: { description: 'Chat and its data permanently deleted' },
          403: { description: 'Caller is not an active chat member' },
          404: { description: 'Chat does not exist' },
        },
      },
    },
    '/chat/{chatId}/message/send': {
      post: {
        tags: ['Messages'],
        summary: 'Send a message',
        parameters: [{ $ref: '#/components/parameters/ChatId' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/SendMessageRequest' } } },
        },
        responses: { 201: { description: 'Message sent' }, 403: { description: 'User is not a chat member' } },
      },
    },
    '/chat/{chatId}/messages': {
      get: {
        tags: ['Messages'],
        summary: 'List messages',
        parameters: [
          { $ref: '#/components/parameters/ChatId' },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 } },
          { name: 'cursor', in: 'query', required: false, schema: { type: 'string' }, description: 'Message ID cursor' },
        ],
        responses: { 200: { description: 'Paginated messages' } },
      },
    },
    '/chat/{chatId}/message/{messageId}': {
      patch: {
        tags: ['Messages'],
        summary: 'Edit a message',
        parameters: [
          { $ref: '#/components/parameters/ChatId' },
          { $ref: '#/components/parameters/MessageId' },
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/EditMessageRequest' } } },
        },
        responses: { 200: { description: 'Message edited' }, 403: { description: 'Only sender can edit' } },
      },
      delete: {
        tags: ['Messages'],
        summary: 'Soft-delete a message',
        parameters: [
          { $ref: '#/components/parameters/ChatId' },
          { $ref: '#/components/parameters/MessageId' },
        ],
        responses: { 200: { description: 'Message deleted' }, 403: { description: 'Sender or group admin required' } },
      },
    },
    '/chat/{chatId}/message/{messageId}/read': {
      post: {
        tags: ['Read Receipts'],
        summary: 'Mark a message read',
        parameters: [
          { $ref: '#/components/parameters/ChatId' },
          { $ref: '#/components/parameters/MessageId' },
        ],
        requestBody: {
          required: false,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ReadMessageRequest' } } },
        },
        responses: { 200: { description: 'Read receipt updated' } },
      },
    },
    '/chat/{chatId}/lastseen': {
      post: {
        tags: ['Read Receipts'],
        summary: 'Update last seen',
        parameters: [{ $ref: '#/components/parameters/ChatId' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LastSeenRequest' } } },
        },
        responses: { 200: { description: 'Last seen updated' } },
      },
    },
    '/user/chats': {
      get: {
        tags: ['Users'],
        summary: 'List authenticated user chats',
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 } },
          { name: 'cursor', in: 'query', required: false, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: { 200: { description: 'User chat list' } },
      },
    },
  },
};

export const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((value) => value.trim()), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use((req: Request, _res: Response, next) => {
  req.requestId = req.headers['x-request-id']?.toString() ?? crypto.randomUUID();
  logger.info({ requestId: req.requestId, method: req.method, route: req.originalUrl }, 'incoming request');
  next();
});
app.use(apiRateLimiter);

app.get('/health', (_req, res) => res.status(200).json({ success: true, status: 'ok' }));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApi));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/chat', messageRoutes);
app.use('/api/v1/chat', receiptRoutes);
app.use('/api/v1/user', userRoutes);
app.use(notFoundMiddleware);
app.use(errorHandler);
