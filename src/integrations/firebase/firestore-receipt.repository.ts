import { Timestamp } from 'firebase-admin/firestore';
import { firestoreClient } from './firestore.client';
import { AppError } from '../../common/errors/AppError';
import { ErrorCodes } from '../../common/constants/error-codes';

export class FirestoreReceiptRepository {
  async markRead(chatId: string, messageId: string, userId: string) {
    const receiptRef = firestoreClient().collection('chats').doc(chatId).collection('messages')
      .doc(messageId).collection('readReceipts').doc(userId);
    await receiptRef.set({ userId, readAt: Timestamp.now() }, { merge: true });
    const receipt = await receiptRef.get();
    const readAt = receipt.data()?.readAt as Timestamp;
    return { userId, readAt: readAt.toDate().toISOString() };
  }

  async updateLastSeen(chatId: string, userId: string, messageId: string) {
    const firestore = firestoreClient();
    const lastSeenRef = firestore.collection('chats').doc(chatId).collection('lastSeen').doc(userId);
    const messageRef = firestore.collection('chats').doc(chatId).collection('messages').doc(messageId);
    await firestore.runTransaction(async (transaction) => {
      const [message, lastSeen] = await Promise.all([transaction.get(messageRef), transaction.get(lastSeenRef)]);
      if (!message.exists) {
        throw new AppError(404, 'Message not found', ErrorCodes.NOT_FOUND);
      }
      const existing = lastSeen.data();
      if (existing?.lastSeenMessageId === messageId) return;
      if (existing?.lastSeenMessageId) {
        const existingMessageRef = firestore.collection('chats').doc(chatId).collection('messages')
          .doc(existing.lastSeenMessageId as string);
        const existingMessage = await transaction.get(existingMessageRef);
        if (existingMessage.exists) {
          const existingTime = existingMessage.data()?.createdAt as Timestamp | undefined;
          const targetTime = message.data()?.createdAt as Timestamp | undefined;
          if (existingTime && targetTime && targetTime.toMillis() < existingTime.toMillis()) {
            throw new AppError(400, 'Last-seen cannot move backward', ErrorCodes.VALIDATION_ERROR);
          }
        }
      }
      transaction.set(lastSeenRef, { userId, lastSeenMessageId: messageId, lastSeenAt: Timestamp.now() }, { merge: true });
    });
    const updated = await lastSeenRef.get();
    const data = updated.data();
    return {
      userId,
      lastSeenMessageId: data?.lastSeenMessageId as string,
      lastSeenAt: (data?.lastSeenAt as Timestamp).toDate().toISOString(),
    };
  }
}
