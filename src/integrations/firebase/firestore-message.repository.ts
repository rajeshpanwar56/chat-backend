import { Timestamp } from 'firebase-admin/firestore';
import { AppError } from '../../common/errors/AppError';
import { ErrorCodes } from '../../common/constants/error-codes';
import { ChatMessage } from '../../modules/messages/message.types';
import { firestoreClient } from './firestore.client';

export class FirestoreMessageRepository {
  private messages(chatId: string) {
    return firestoreClient().collection('chats').doc(chatId).collection('messages');
  }

  async send(chatId: string, senderId: string, text: string, idempotencyKey?: string): Promise<ChatMessage> {
    const collection = this.messages(chatId);
    const document = idempotencyKey ? collection.doc(idempotencyKey) : collection.doc();
    const existing = await document.get();
    if (existing.exists) return this.map(existing.id, existing.data());

    const serverTimestamp = Timestamp.now();
    await document.set({
      id: document.id,
      chatId,
      senderId,
      text,
      createdAt: serverTimestamp,
      updatedAt: serverTimestamp,
      edited: false,
      deleted: false,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
    const saved = await document.get();
    return this.map(saved.id, saved.data());
  }

  async get(chatId: string, limit: number, cursor?: string) {
    let query = this.messages(chatId).orderBy('createdAt', 'desc').limit(limit + 1);
    if (cursor) {
      const cursorDocument = await this.messages(chatId).doc(cursor).get();
      if (!cursorDocument.exists) throw new AppError(400, 'Invalid pagination cursor', ErrorCodes.VALIDATION_ERROR);
      query = query.startAfter(cursorDocument);
    }
    const snapshot = await query.get();
    const hasMore = snapshot.docs.length > limit;
    const page = hasMore ? snapshot.docs.slice(0, limit) : snapshot.docs;
    return {
      data: page.map((document) => this.map(document.id, document.data())),
      nextCursor: hasMore ? page[page.length - 1]?.id ?? null : null,
      hasMore,
    };
  }

  async find(chatId: string, messageId: string): Promise<ChatMessage | null> {
    const document = await this.messages(chatId).doc(messageId).get();
    return document.exists ? this.map(document.id, document.data()) : null;
  }

  async edit(chatId: string, messageId: string, senderId: string, text: string) {
    const document = this.messages(chatId).doc(messageId);
    const existing = await document.get();
    if (!existing.exists) throw new AppError(404, 'Message not found', ErrorCodes.NOT_FOUND);
    if (existing.data()?.senderId !== senderId) throw new AppError(403, 'Only the sender may edit this message', ErrorCodes.FORBIDDEN);
    await document.update({ text, updatedAt: Timestamp.now(), edited: true });
    const updated = await document.get();
    return this.map(updated.id, updated.data());
  }

  async softDelete(chatId: string, messageId: string) {
    const document = this.messages(chatId).doc(messageId);
    const existing = await document.get();
    if (!existing.exists) throw new AppError(404, 'Message not found', ErrorCodes.NOT_FOUND);
    await document.update({ text: 'This message was deleted', deleted: true, updatedAt: Timestamp.now() });
    const updated = await document.get();
    return this.map(updated.id, updated.data());
  }

  private map(id: string, data: FirebaseFirestore.DocumentData | undefined): ChatMessage {
    const value = data ?? {};
    return {
      id,
      chatId: value.chatId as string,
      senderId: value.senderId as string,
      text: value.text as string,
      createdAt: (value.createdAt as Timestamp)?.toDate().toISOString() ?? new Date(0).toISOString(),
      updatedAt: (value.updatedAt as Timestamp)?.toDate().toISOString() ?? new Date(0).toISOString(),
      edited: Boolean(value.edited),
      deleted: Boolean(value.deleted),
    };
  }
}
