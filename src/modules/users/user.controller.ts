import { Request, Response } from 'express';
import { successResponse } from '../../common/utils/response';
import { Messages } from '../../common/constants/messages';
import { ChatService } from '../chats/chat.service';

export class UserController {
  constructor(private readonly chatService = new ChatService()) {}
  listChats = async (req: Request, res: Response) => {
    const result = await this.chatService.listUserChats(
      req.authUser!.id,
      Number(req.query.limit),
      req.query.cursor as string | undefined,
    );
    return successResponse(res, 200, Messages.CHATS_FETCHED, result.data, {
      limit: Number(req.query.limit),
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    });
  };
}
