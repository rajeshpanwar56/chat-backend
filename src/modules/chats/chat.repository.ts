import { prisma } from '../../config/database';
import { ChatDetails } from './chat.types';

export class ChatRepository {
  async findUser(id: string) {
    return prisma.user.findUnique({ where: { id, isActive: true }, select: { id: true } });
  }

  async findActiveMember(chatId: string, userId: string) {
    return prisma.chatMember.findUnique({
      where: { chatId_userId: { chatId, userId } },
      select: { id: true, isActive: true, isAdmin: true },
    });
  }

  async createOrGetOneToOne(requestingUserId: string, userAId: string, userBId: string): Promise<ChatDetails> {
    if (userAId === userBId) throw new Error('SELF_CHAT');
    if (requestingUserId !== userAId && requestingUserId !== userBId) throw new Error('UNAUTHORIZED_CHAT');
    const [a, b] = await Promise.all([this.findUser(userAId), this.findUser(userBId)]);
    if (!a || !b) throw new Error('USER_NOT_FOUND');

    const pairKey = this.normalizePairKey(userAId, userBId);
    const chat = await prisma.$transaction(async (tx) => {
      const existing = await tx.chat.findUnique({
        where: { pairKey },
        include: { members: { where: { isActive: true }, select: { userId: true } } },
      });
      if (existing) return existing;

      return tx.chat.create({
        data: {
          type: 'ONE_TO_ONE',
          pairKey,
          members: {
            create: [
              { userId: userAId, isActive: true },
              { userId: userBId, isActive: true },
            ],
          },
        },
        include: { members: { where: { isActive: true }, select: { userId: true } } },
      });
    });

    return this.toDetails(chat);
  }

  async listForUser(userId: string, limit: number, cursor?: string) {
    const skip = cursor ? 1 : 0;
    const chats = await prisma.chat.findMany({
      where: { members: { some: { userId, isActive: true } } },
      include: { members: { where: { isActive: true }, select: { userId: true } } },
      orderBy: { updatedAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip } : {}),
    });
    const hasMore = chats.length > limit;
    const page = hasMore ? chats.slice(0, limit) : chats;
    return {
      data: page.map((chat) => this.toDetails(chat)),
      nextCursor: hasMore ? page[page.length - 1]?.id ?? null : null,
      hasMore,
    };
  }

  async deleteChat(chatId: string): Promise<void> {
    await prisma.chat.delete({ where: { id: chatId } });
  }

  private normalizePairKey(a: string, b: string): string {
    return [a, b].sort().join(':');
  }

  private toDetails(chat: {
    id: string; type: 'ONE_TO_ONE' | 'GROUP'; pairKey: string | null; title: string | null;
    createdAt: Date; updatedAt: Date; members: Array<{ userId: string }>;
  }): ChatDetails {
    return {
      id: chat.id,
      type: chat.type,
      pairKey: chat.pairKey,
      title: chat.title,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
      memberIds: chat.members.map((member) => member.userId),
    };
  }
}
