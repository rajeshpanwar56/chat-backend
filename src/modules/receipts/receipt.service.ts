import { AppError } from '../../common/errors/AppError';
import { ErrorCodes } from '../../common/constants/error-codes';
import { ChatService } from '../chats/chat.service';
import { FirestoreMessageRepository } from '../../integrations/firebase/firestore-message.repository';
import { FirestoreReceiptRepository } from '../../integrations/firebase/firestore-receipt.repository';

export class ReceiptService {
  constructor(
    private readonly chatService = new ChatService(),
    private readonly messages = new FirestoreMessageRepository(),
    private readonly receipts = new FirestoreReceiptRepository(),
  ) {}

  async markRead(chatId: string, messageId: string, userId: string) {
    await this.chatService.ensureActiveMember(chatId, userId);
    const message = await this.messages.find(chatId, messageId);
    if (!message) throw new AppError(404, 'Message not found', ErrorCodes.NOT_FOUND);
    if (message.senderId === userId) throw new AppError(400, 'You cannot mark your own message as read', ErrorCodes.VALIDATION_ERROR);
    return this.receipts.markRead(chatId, messageId, userId);
  }

  async updateLastSeen(chatId: string, messageId: string, userId: string) {
    await this.chatService.ensureActiveMember(chatId, userId);
    const message = await this.messages.find(chatId, messageId);
    if (!message) throw new AppError(404, 'Message not found', ErrorCodes.NOT_FOUND);
    return this.receipts.updateLastSeen(chatId, userId, messageId);
  }
}
