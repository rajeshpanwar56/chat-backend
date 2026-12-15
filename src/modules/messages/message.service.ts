import { AppError } from '../../common/errors/AppError';
import { ErrorCodes } from '../../common/constants/error-codes';
import { ChatService } from '../chats/chat.service';
import { FirestoreMessageRepository } from '../../integrations/firebase/firestore-message.repository';

export class MessageService {
  constructor(
    private readonly chatService = new ChatService(),
    private readonly repository = new FirestoreMessageRepository(),
  ) {}

  async send(chatId: string, senderId: string, text: string, idempotencyKey?: string) {
    await this.chatService.ensureActiveMember(chatId, senderId);
    return this.repository.send(chatId, senderId, text, idempotencyKey);
  }

  async get(chatId: string, userId: string, limit: number, cursor?: string) {
    await this.chatService.ensureActiveMember(chatId, userId);
    return this.repository.get(chatId, limit, cursor);
  }

  async edit(chatId: string, messageId: string, userId: string, text: string) {
    await this.chatService.ensureActiveMember(chatId, userId);
    return this.repository.edit(chatId, messageId, userId, text);
  }

  async delete(chatId: string, messageId: string, userId: string) {
    const member = await this.chatService.ensureActiveMember(chatId, userId);
    const message = await this.repository.find(chatId, messageId);
    if (!message) throw new AppError(404, 'Message not found', ErrorCodes.NOT_FOUND);
    if (message.senderId !== userId && !member.isAdmin) {
      throw new AppError(403, 'Only the sender or a group admin may delete this message', ErrorCodes.FORBIDDEN);
    }
    return this.repository.softDelete(chatId, messageId);
  }
}
