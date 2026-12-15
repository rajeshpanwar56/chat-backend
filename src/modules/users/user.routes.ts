import { Router } from 'express';
import { authMiddleware } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { UserController } from './user.controller';
import { listChatsSchema } from './user.validation';

const router = Router();
const controller = new UserController();
router.use(authMiddleware);
router.get('/chats', validate(listChatsSchema), asyncHandler(controller.listChats));
export default router;
