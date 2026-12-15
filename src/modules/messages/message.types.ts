export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
  updatedAt: string;
  edited: boolean;
  deleted: boolean;
  idempotencyKey?: string;
}
