import { Request, Response } from 'express';
import { successResponse } from '../../common/utils/response';
import { ReceiptService } from './receipt.service';

export class ReceiptController {
  constructor(private readonly service = new ReceiptService()) {}
  markRead = async (req: Request, res: Response) =>
    successResponse(res, 200, 'Read receipt updated successfully',
      await this.service.markRead(String(req.params.chatId), String(req.params.messageId), req.authUser!.id));
  updateLastSeen = async (req: Request, res: Response) =>
    successResponse(res, 200, 'Last-seen updated successfully',
      await this.service.updateLastSeen(String(req.params.chatId), req.body.messageId, req.authUser!.id));
}
