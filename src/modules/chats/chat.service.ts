import { AppError } from '../../common/errors/AppError';
import { ErrorCodes } from '../../common/constants/error-codes';
import { ChatRepository } from './chat.repository';
import { FirestoreChatRepository } from '../../integrations/firebase/firestore-chat.repository';

export class ChatService {
  constructor(
    private readonly repository = new ChatRepository(),
    private readonly firestoreRepository = new FirestoreChatRepository(),
  ) {}

  async createOrGet(requestingUserId: string, userAId: string, userBId: string) {
    try {
      return await this.repository.createOrGetOneToOne(requestingUserId, userAId, userBId);
    } catch (error) {
      if (error instanceof Error && error.message === 'SELF_CHAT') {
        throw new AppError(400, 'A user cannot create a chat with themselves', ErrorCodes.VALIDATION_ERROR);
      }
      if (error instanceof Error && error.message === 'UNAUTHORIZED_CHAT') {
        throw new AppError(403, 'You must be one of the chat participants', ErrorCodes.FORBIDDEN);
      }
      if (error instanceof Error && error.message === 'USER_NOT_FOUND') {
        throw new AppError(404, 'One or both users were not found', ErrorCodes.NOT_FOUND);
      }
      throw error;
    }
  }

  async ensureActiveMember(chatId: string, userId: string) {
    const member = await this.repository.findActiveMember(chatId, userId);
    if (!member?.isActive) throw new AppError(403, 'You are not an active member of this chat', ErrorCodes.FORBIDDEN);
    return member;
  }

  async listUserChats(userId: string, limit: number, cursor?: string) {
    return this.repository.listForUser(userId, limit, cursor);
  }

  async deleteChat(chatId: string, userId: string): Promise<void> {
    await this.ensureActiveMember(chatId, userId);
    await this.firestoreRepository.deleteChat(chatId);
    await this.repository.deleteChat(chatId);
  }
}
