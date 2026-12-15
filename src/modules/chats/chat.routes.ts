import { Router } from 'express';
import { authMiddleware } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { ChatController } from './chat.controller';
import { chatIdParamSchema, createChatSchema } from './chat.validation';

const router = Router();
const controller = new ChatController();
router.use(authMiddleware);
router.post('/create', validate(createChatSchema), asyncHandler(controller.create));
router.delete('/:chatId', validate(chatIdParamSchema), asyncHandler(controller.delete));
export default router;
