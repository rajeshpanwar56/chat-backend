import { Request, Response } from 'express';
import { successResponse } from '../../common/utils/response';
import { Messages } from '../../common/constants/messages';
import { ChatService } from './chat.service';

export class ChatController {
  constructor(private readonly service = new ChatService()) {}
  create = async (req: Request, res: Response) => {
    const chat = await this.service.createOrGet(req.authUser!.id, req.body.userAId, req.body.userBId);
    return successResponse(res, 201, Messages.CHAT_CREATED, { chatId: chat.id, chat });
  };
  delete = async (req: Request, res: Response) => {
    const chatId = String(req.params.chatId);
    await this.service.deleteChat(chatId, req.authUser!.id);
    return successResponse(res, 200, 'Chat permanently deleted', { chatId, deleted: true });
  };
}
