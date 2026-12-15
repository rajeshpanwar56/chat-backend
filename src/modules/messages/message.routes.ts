import { Router } from 'express';
import { authMiddleware } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { MessageController } from './message.controller';
import { sendMessageSchema, getMessagesSchema, editMessageSchema, messageActionSchema } from './message.validation';

const router = Router();
const controller = new MessageController();
router.use(authMiddleware);
router.post('/:chatId/message/send', validate(sendMessageSchema), asyncHandler(controller.send));
router.get('/:chatId/messages', validate(getMessagesSchema), asyncHandler(controller.get));
router.patch('/:chatId/message/:messageId', validate(editMessageSchema), asyncHandler(controller.edit));
router.delete('/:chatId/message/:messageId', validate(messageActionSchema), asyncHandler(controller.delete));
export default router;
