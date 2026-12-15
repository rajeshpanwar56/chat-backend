import { firestoreClient } from './firestore.client';

export class FirestoreChatRepository {
  async deleteChat(chatId: string): Promise<void> {
    const firestore = firestoreClient();
    const chatDocument = firestore.collection('chats').doc(chatId);
    await firestore.recursiveDelete(chatDocument);
  }
}
