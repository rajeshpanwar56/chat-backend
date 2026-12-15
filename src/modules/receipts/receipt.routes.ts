import { Router } from 'express';
import { authMiddleware } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { ReceiptController } from './receipt.controller';
import { markReadSchema, lastSeenSchema } from './receipt.validation';

const router = Router();
const controller = new ReceiptController();
router.use(authMiddleware);
router.post('/:chatId/message/:messageId/read', validate(markReadSchema), asyncHandler(controller.markRead));
router.post('/:chatId/lastseen', validate(lastSeenSchema), asyncHandler(controller.updateLastSeen));
export default router;
