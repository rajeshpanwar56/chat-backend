import { Request, Response } from 'express';
import { successResponse } from '../../common/utils/response';
import { Messages } from '../../common/constants/messages';
import { MessageService } from './message.service';

export class MessageController {
  constructor(private readonly service = new MessageService()) {}
  send = async (req: Request, res: Response) => {
    const idempotencyKey = typeof req.headers['idempotency-key'] === 'string'
      ? req.headers['idempotency-key']
      : undefined;
    const chatId = String(req.params.chatId);
    const message = await this.service.send(chatId, req.authUser!.id, req.body.text, idempotencyKey);
    return successResponse(res, 201, Messages.MESSAGE_SENT, message);
  };
  get = async (req: Request, res: Response) => {
    const result = await this.service.get(
      String(req.params.chatId),
      req.authUser!.id,
      Number(req.query.limit),
      req.query.cursor as string | undefined,
    );
    return successResponse(res, 200, Messages.MESSAGES_FETCHED, result.data, {
      limit: Number(req.query.limit),
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    });
  };
  edit = async (req: Request, res: Response) =>
    successResponse(res, 200, 'Message updated successfully',
      await this.service.edit(String(req.params.chatId), String(req.params.messageId), req.authUser!.id, req.body.text));
  delete = async (req: Request, res: Response) =>
    successResponse(res, 200, 'Message deleted successfully',
      await this.service.delete(String(req.params.chatId), String(req.params.messageId), req.authUser!.id));
}
